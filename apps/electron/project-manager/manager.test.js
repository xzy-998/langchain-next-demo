const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const { execFileSync } = require('node:child_process')

// 获取本轮测试的空闲本机端口，关闭探测监听后供被测服务绑定。
async function freePort() {
  const server = require('node:net').createServer()
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const port = server.address().port
  await new Promise(resolve => server.close(resolve))
  return port
}

// 每个用例使用自己创建的目录，只清理该目录内的数据。
async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'project-manager-test-'))
  t.after(() => fs.rm(root, { recursive: true, force: true }))
  return root
}

// 创建独立测试仓库，所有提交和暂存操作均限定在该仓库。
function git(root, ...args) {
  return execFileSync('git', ['-c', 'user.name=项目管理测试', '-c', 'user.email=test@example.local', '-c', 'core.autocrlf=false', ...args], { cwd: root, encoding: 'utf8', windowsHide: true })
}

test('扫描识别嵌套项目，跳过依赖目录并可取消', async (t) => {
  const { scanProjects } = require('./projects')
  const root = await fixture(t)
  for (const folder of ['中文 项目', '中文 项目/packages/ui', 'node_modules/假项目']) {
    await fs.mkdir(path.join(root, folder), { recursive: true })
    await fs.writeFile(path.join(root, folder, 'package.json'), JSON.stringify({ name: folder, scripts: { build: 'vite build' }, dependencies: { vue: '3.5.13' } }))
  }
  const found = await scanProjects([root])
  assert.equal(found.projects.length, 2)
  assert.equal(found.projects[1].parentRoot, found.projects[0].root)
  assert.equal(found.projects[0].packageManager, 'npm')
  const controller = new AbortController()
  controller.abort()
  const cancelled = await scanProjects([root], { signal: controller.signal })
  assert.equal(cancelled.cancelled, true)
  assert.equal(cancelled.projects.length, 0)
})

test('Git 正确读取中文路径、暂存区、未跟踪文件和分页历史', async (t) => {
  const { readGit, readDiff, runGit } = require('./git')
  const root = await fixture(t)
  git(root, 'init')
  await fs.writeFile(path.join(root, '中文 文件.txt'), '初始\n')
  git(root, 'add', '.')
  git(root, 'commit', '-m', '初次提交')
  await fs.writeFile(path.join(root, '中文 文件.txt'), '修改内容\n')
  await fs.writeFile(path.join(root, '新文件.txt'), '新文件内容\n')
  let result = await readGit(root)
  assert.equal(result.available, true)
  assert.equal(result.files.find(item => item.path === '中文 文件.txt').worktree, 'M')
  assert.equal(result.history[0].subject, '初次提交')
  assert.match(await readDiff(root, { file: '新文件.txt' }), /新文件内容/)
  await runGit(root, { action: 'stage', file: '中文 文件.txt' })
  result = await readGit(root)
  assert.equal(result.files.find(item => item.path === '中文 文件.txt').index, 'M')
  assert.match(await readDiff(root, { file: '中文 文件.txt', staged: true }), /修改内容/)
  assert.match(await readDiff(root, { commit: result.history[0].hash }), /初始/)
  assert.equal((await readGit(root, { skip: 30 })).history.length, 0)
  git(root, 'commit', '-m', '更新测试文件内容')
  git(root, 'mv', '中文 文件.txt', '改名 文件.txt')
  const renamed = (await readGit(root)).files.find(item => item.path === '改名 文件.txt')
  assert.equal(renamed.index, 'R')
  assert.equal(renamed.originalPath, '中文 文件.txt')
  await assert.rejects(runGit(root, { action: 'reset-hard' }), /不支持/)
})

test('空仓库与普通目录不会伪造 Git 历史', async (t) => {
  const { readGit } = require('./git')
  const root = await fixture(t)
  assert.equal((await readGit(root)).available, false)
  git(root, 'init')
  assert.deepEqual((await readGit(root)).history, [])
})

test('静态部署提供 Vue 路由，拒绝越界且缺失静态资源返回 404', async (t) => {
  const { createStaticDeployment } = require('./deployment')
  const root = await fixture(t)
  await fs.mkdir(path.join(root, 'dist'))
  await fs.writeFile(path.join(root, 'dist/index.html'), '<h1>Vue 部署成功</h1>')
  const server = await createStaticDeployment(root, { directory: 'dist', port: 0, host: '127.0.0.1' })
  t.after(() => server.close())
  assert.match(await (await fetch(`${server.url}/dashboard`)).text(), /Vue 部署成功/)
  assert.equal((await fetch(`${server.url}/missing.js`)).status, 404)
  assert.equal((await fetch(`${server.url}/..%2fpackage.json`)).status, 403)
  await assert.rejects(createStaticDeployment(root, { directory: '../', port: 0 }), /项目目录/)
})

test('任务执行真实 Node 脚本，按项目登记结果与退出状态', async (t) => {
  const { createTaskManager } = require('./tasks')
  const root = await fixture(t)
  await fs.writeFile(path.join(root, 'package.json'), JSON.stringify({ scripts: { check: 'node -e "console.log(12345)"' } }))
  const manager = createTaskManager()
  t.after(() => manager.dispose())
  const started = await manager.startScript(root, { script: 'check' })
  await manager.wait(started.id)
  const task = manager.list(root)[0]
  assert.equal(task.state, 'succeeded')
  assert.match(task.output, /12345/)
  await assert.rejects(manager.startScript(root, { script: 'does-not-exist' }), /不存在/)
})

// 创建真实 Nest 容器并模拟 Electron 两端消息，便于覆盖实际接口与错误传递。
async function modelClientFixture(t) {
  const { EventEmitter } = require('node:events')
  const { startModelBackend } = require('./model-backend')
  const { startModelClient } = require('./model-client')
  const child = new EventEmitter()
  const parentPort = new EventEmitter()
  child.pid = 1
  child.kill = () => child.emit('exit', 0)
  child.postMessage = data => parentPort.emit('message', { data })
  parentPort.postMessage = data => child.emit('message', data)
  const client = startModelClient({ fork: () => child }, process.cwd())
  t.after(() => client.stop())
  const application = await startModelBackend(parentPort)
  t.after(() => application.close())
  return client
}

test('AI 增强仅在明确请求且具备草稿、描述和模型配置时执行', async (t) => {
  const client = await modelClientFixture(t)
  await assert.rejects(client.enhance({ description: '部署我的 Vue 网站' }, {}), /端口|域名|模型/)
  await assert.rejects(client.enhance({ description: '网站', serverName: 'localhost', port: 8080, mode: 'static', directory: 'D:/web/dist', config: 'events {} http {}' }, {}), /模型/)
})

test('Nginx 语法校验失败时保持已有文件且不触发重载', async (t) => {
  const { applyNginx } = require('./nginx')
  const root = await fixture(t)
  const target = path.join(root, 'nginx.conf')
  await fs.writeFile(target, '原有配置')
  await assert.rejects(applyNginx({ executable: process.execPath, prefix: root, target, config: '无效配置', reload: true }))
  assert.equal(await fs.readFile(target, 'utf8'), '原有配置')
})

test('项目服务拒绝未知目录，密钥不回传，已删除项目仍可从清单隐藏', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const project = path.join(root, '项目')
  await fs.mkdir(project)
  await fs.writeFile(path.join(project, 'package.json'), '{"name":"service-test"}')
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), chooseDirectory: async () => project, secureStore: { available: () => true, encrypt: value => `encrypted:${value}`, decrypt: value => value.slice(10) } })
  t.after(() => service.dispose())
  await assert.rejects(service.invoke('git', { root }), /未经过/)
  const added = await service.invoke('addProject')
  const settings = await service.invoke('saveSettings', { scanRoots: [root], baseUrl: 'http://localhost:9999/v1', model: 'test', apiKey: 'test-secret' })
  assert.equal(settings.model.hasKey, true)
  assert.equal(JSON.stringify(settings).includes('test-secret'), false)
  await fs.rm(project, { recursive: true })
  await service.invoke('hideProject', { root: added.root })
  assert.equal((await service.invoke('initialize')).projects.length, 0)
})

test('扫描不跟随目录链接，静态服务不泄露链接到产物外的文件', async (t) => {
  const { scanProjects } = require('./projects')
  const { createStaticDeployment } = require('./deployment')
  const root = await fixture(t)
  const outside = await fixture(t)
  await fs.writeFile(path.join(outside, 'package.json'), '{"name":"outside"}')
  await fs.mkdir(path.join(root, 'dist'))
  await fs.writeFile(path.join(root, 'dist/index.html'), 'index')
  await fs.symlink(outside, path.join(root, 'shortcut'), process.platform === 'win32' ? 'junction' : 'dir')
  await fs.symlink(outside, path.join(root, 'dist/leak'), process.platform === 'win32' ? 'junction' : 'dir')
  assert.equal((await scanProjects([root])).projects.length, 0)
  const server = await createStaticDeployment(root, { directory: 'dist', port: 0 })
  t.after(() => server.close())
  assert.equal((await fetch(`${server.url}/leak/package.json`)).status, 403)
})

test('独立模型服务调用真实 HTTP 兼容接口，只发送站点参数和当前草稿', async (t) => {
  const client = await modelClientFixture(t)
  const http = require('node:http')
  let received = null
  const server = http.createServer(async (request, response) => {
    const chunks = []
    for await (const chunk of request) chunks.push(chunk)
    received = { url: request.url, authorization: request.headers.authorization, body: JSON.parse(Buffer.concat(chunks)) }
    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ config: 'events {}\nhttp { server { listen 8080; } }', explanation: '根据站点端口配置', missingParameters: [] }) } }] }))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const config = 'events {} http { server { listen 8080; } }'
  const result = await client.enhance({ description: 'Vue history 站点', mode: 'static', serverName: 'localhost', port: 8080, directory: 'D:/web/dist', config, root: 'D:/private-project', executable: 'private-nginx.exe', target: 'private-nginx.conf' }, { baseUrl: `http://127.0.0.1:${server.address().port}/v1`, model: 'test-model', apiKey: 'test-key' })
  assert.equal(received.url, '/v1/chat/completions')
  assert.equal(received.authorization, 'Bearer test-key')
  assert.match(received.body.messages[1].content, /Vue history/)
  assert.equal(JSON.parse(received.body.messages[1].content).config, config)
  assert.equal(received.body.messages[1].content.includes('private-'), false)
  assert.match(result.config, /listen 8080/)
  client.stop()
  await assert.rejects(client.enhance({}, {}), /模型服务已停止/)
})

test('AI 增强把已保存的模型设置交给独立服务，主进程不请求模型', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const project = path.join(root, 'project')
  await fs.mkdir(project)
  await fs.writeFile(path.join(project, 'package.json'), '{"name":"model-service-test"}')
  const modelRequest = t.mock.fn(async () => ({ config: 'events {} http {}', explanation: '已增强' }))
  const mainFetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('主进程直接请求了模型') })
  const service = await createManagerService({
    dataDirectory: path.join(root, 'data'), chooseDirectory: async () => project, enhanceWithModel: modelRequest,
    secureStore: { available: () => true, encrypt: () => 'encrypted-key', decrypt: () => 'test-key' }
  })
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  const settings = await service.invoke('saveSettings', { scanRoots: [root], baseUrl: 'http://127.0.0.1:33519/v1', model: 'test-model', apiKey: 'test-key' })
  const request = { root: added.root, mode: 'static', directory: root, port: 8080, serverName: 'localhost', description: '增强当前配置', config: 'events {} http {}' }
  assert.equal((await service.invoke('enhanceNginx', request)).explanation, '已增强')
  assert.deepEqual(modelRequest.mock.calls[0].arguments, [request, { baseUrl: settings.model.baseUrl, model: settings.model.model, apiKey: 'test-key' }])
  assert.deepEqual(Object.keys(settings.model).sort(), ['baseUrl', 'hasKey', 'model'])
  assert.equal(mainFetch.mock.callCount(), 0)
})

test('Git 未跟踪子目录按文件列出，分离 HEAD 不显示命令错误', async (t) => {
  const { readGit } = require('./git')
  const root = await fixture(t)
  git(root, 'init')
  await fs.writeFile(path.join(root, 'existing.txt'), 'base\n')
  git(root, 'add', '.'); git(root, 'commit', '-m', '建立测试基线')
  await fs.mkdir(path.join(root, '新目录'))
  await fs.writeFile(path.join(root, '新目录/文件.txt'), 'new\n')
  assert.equal((await readGit(root)).files[0].path, '新目录/文件.txt')
  git(root, 'checkout', '--detach', 'HEAD')
  assert.equal((await readGit(root)).branch, '分离 HEAD')
})

test('monorepo 子项目的 Git 路径相对于项目，提交不夹带其他项目暂存内容', async (t) => {
  const { readGit, readDiff, runGit } = require('./git')
  const root = await fixture(t)
  const child = path.join(root, 'packages/ui')
  await fs.mkdir(child, { recursive: true })
  await fs.writeFile(path.join(child, '界面.txt'), 'before\n')
  await fs.writeFile(path.join(root, '外部.txt'), 'before\n')
  git(root, 'init'); git(root, 'add', '.'); git(root, 'commit', '-m', '初始化多项目仓库')
  await fs.writeFile(path.join(child, '界面.txt'), 'after\n')
  await fs.writeFile(path.join(root, '外部.txt'), 'after\n')
  const result = await readGit(child)
  assert.deepEqual(result.files.map(file => file.path), ['界面.txt'])
  assert.match(await readDiff(child, { file: '界面.txt' }), /after/)
  git(root, 'add', '外部.txt')
  await assert.rejects(runGit(child, { action: 'commit', message: '测试提交' }), /其他项目/)
})

test('Nginx 拒绝同一行中的外部加载及可执行扩展，允许注释和引号中的普通文本', () => {
  const { validateConfig } = require('./nginx')
  for (const config of ['events {} http { include other.conf; }', 'events {} load_module modules/test.so;', 'events {} http { server { js_content handler; } }']) {
    assert.throws(() => validateConfig(config), /外部加载|可执行/)
  }
  assert.doesNotThrow(() => validateConfig('events {} http { # include 是说明\n server { add_header X-Note "text; include example"; } }'))
})

test('模型密钥加密失败后仍保留上次保存的设置', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  let available = true
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), secureStore: { available: () => available, encrypt: value => `encrypted:${value}` } })
  t.after(() => service.dispose())
  const settings = await service.invoke('saveSettings', { scanRoots: [root], baseUrl: 'http://localhost:9999/v1', model: 'original', apiKey: 'original-key' })
  available = false
  await assert.rejects(service.invoke('saveSettings', { scanRoots: [path.join(root, 'other')], model: 'changed', apiKey: 'new-key' }), /加密存储/)
  assert.deepEqual((await service.invoke('initialize')).settings, settings)
})

test('任务停止会结束本工具创建的进程并保留真实停止状态', async (t) => {
  const { createTaskManager } = require('./tasks')
  const root = await fixture(t)
  const states = []
  const manager = createTaskManager({ onEvent: event => states.push(event.task.state) })
  t.after(() => manager.dispose())
  const started = manager.start(root, process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { label: '停止测试' })
  assert.equal(manager.stop(started.id), true)
  assert.equal(states.at(-1), 'stopping')
  assert.equal((await manager.wait(started.id)).state, 'stopped')
  assert.equal(manager.stop(started.id), false)
})

test('重新识别更新缓存清单，重启保留新脚本及原有项目分组', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const project = path.join(root, 'project')
  await fs.mkdir(project)
  await fs.writeFile(path.join(project, 'package.json'), '{"name":"before","scripts":{"old":"node old.js"}}')
  const options = { dataDirectory: path.join(root, 'data'), chooseDirectory: async () => project }
  const service = await createManagerService(options)
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  await service.invoke('saveProjectPreferences', { root: added.root, favorite: true, group: '验收' })
  await fs.writeFile(path.join(project, 'package.json'), '{"name":"after","scripts":{"check":"node check.js"}}')
  const refreshed = await service.invoke('refreshProject', { root: added.root })
  assert.equal(refreshed.name, 'after')
  assert.deepEqual((await service.invoke('initialize')).projects[0].scripts, { check: 'node check.js' })
  await service.dispose()
  const restored = await createManagerService(options)
  t.after(() => restored.dispose())
  const saved = (await restored.invoke('initialize')).projects[0]
  assert.equal(saved.name, 'after')
  assert.equal(saved.group, '验收')
  assert.equal(saved.favorite, true)
})

test('Nginx 文件事务在受控执行器下备份写入，重载失败恢复原配置', async (t) => {
  const { applyNginx } = require('./nginx')
  const root = await fixture(t)
  const target = path.join(root, 'nginx.conf')
  const config = 'events {} http { server { listen 8080; } }'
  await fs.writeFile(target, '原配置')
  const calls = []
  // 此执行器只验证编排和磁盘事务，不代替真实 nginx -t。
  const execute = async (executable, args) => {
    calls.push(args[0])
    if (args[0] === '-t') assert.equal(await fs.readFile(args.at(-1), 'utf8'), config)
    if (args[0] === '-s') {
      assert.equal(await fs.readFile(target, 'utf8'), config)
      throw new Error('测试重载失败')
    }
    return { output: '受控校验结果', exitCode: 0 }
  }
  await assert.rejects(applyNginx({ executable: 'test-nginx', prefix: root, target, config, reload: true }, execute), /已恢复/)
  assert.deepEqual(calls, ['-t', '-s'])
  assert.equal(await fs.readFile(target, 'utf8'), '原配置')
  const applied = await applyNginx({ executable: 'test-nginx', prefix: root, target, config, reload: false }, execute)
  assert.equal(await fs.readFile(applied.backup, 'utf8'), '原配置')
  assert.equal(await fs.readFile(target, 'utf8'), config)
  assert.equal((await fs.readdir(root)).some(name => name.endsWith('.tmp') || name.startsWith('.manager-check-')), false)
})

test('日夜模式默认白天，重启服务后保留选择，拒绝未知模式', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const dataDirectory = path.join(root, 'data')
  let service = await createManagerService({ dataDirectory })
  t.after(() => service.dispose())
  await service.invoke('saveSettings', { scanRoots: [root] })
  assert.equal((await service.invoke('initialize')).settings.theme, 'light')
  assert.equal(service.getTheme(), 'light')
  await service.invoke('saveTheme', { theme: 'dark' })
  await assert.rejects(service.invoke('saveTheme', { theme: 'unknown' }), /模式/)
  await service.dispose()
  service = await createManagerService({ dataDirectory })
  assert.equal(service.getTheme(), 'dark')
  assert.equal((await service.invoke('initialize')).settings.theme, 'dark')
  await service.invoke('saveTheme', { theme: 'light' })
  assert.equal(service.getTheme(), 'light')
})

test('本地 Nginx 静态站点无需描述或模型，按显式选项生成完整草稿', async () => {
  const { generateNginx, validateConfig } = require('./nginx')
  const result = await generateNginx({ mode: 'static', serverName: 'localhost', port: 8080, directory: 'D:\\中文 项目\\dist', historyFallback: true, gzip: true, cacheStatic: true })
  assert.match(result.config, /events\s*\{/)
  assert.match(result.config, /http\s*\{/)
  assert.match(result.config, /root "D:\/中文 项目\/dist";/)
  assert.match(result.config, /try_files \$uri \$uri\/ \/index\.html;/)
  assert.match(result.config, /gzip on;/)
  assert.match(result.config, /expires 1d;/)
  assert.doesNotMatch(result.config, /include\s|proxy_pass/)
  assert.match(result.explanation, /本地/)
  assert.doesNotThrow(() => validateConfig(result.config))
  const basic = await generateNginx({ mode: 'static', serverName: 'localhost', port: 8080, directory: '/srv/web/dist' })
  assert.match(basic.config, /try_files \$uri \$uri\/ =404;/)
  assert.doesNotMatch(basic.config, /gzip on;|expires 1d;/)
})

test('本地 Nginx 反向代理支持显式 WebSocket、HTTPS 上游和 TLS 证书', async () => {
  const { generateNginx, validateConfig } = require('./nginx')
  const result = await generateNginx({ mode: 'proxy', serverName: 'demo.example.test', port: 8443, upstream: 'https://upstream.example.test/api/', websocket: true, tls: true, certificate: 'D:\\站点 证书\\fullchain.pem', certificateKey: 'D:\\站点 证书\\private.key' })
  assert.match(result.config, /listen 8443 ssl;/)
  assert.match(result.config, /ssl_certificate "D:\/站点 证书\/fullchain\.pem";/)
  assert.match(result.config, /proxy_pass "https:\/\/upstream\.example\.test\/api\/";/)
  assert.match(result.config, /proxy_ssl_server_name on;/)
  assert.match(result.config, /map \$http_upgrade \$connection_upgrade/)
  assert.match(result.config, /proxy_set_header Connection \$connection_upgrade;/)
  assert.doesNotThrow(() => validateConfig(result.config))
  const basic = await generateNginx({ mode: 'proxy', serverName: 'localhost', port: 8080, upstream: 'http://127.0.0.1:33211' })
  assert.doesNotMatch(basic.config, /map |ssl_certificate|proxy_ssl_server_name|proxy_set_header Upgrade/)
})

test('本地 Nginx 拒绝缺失参数、相对路径和指令注入', async () => {
  const { generateNginx } = require('./nginx')
  const site = { mode: 'static', serverName: 'localhost', port: 8080, directory: '/srv/web/dist' }
  await assert.rejects(generateNginx({ ...site, serverName: 'localhost; include other.conf;' }), /域名/)
  await assert.rejects(generateNginx({ ...site, directory: 'dist' }), /绝对路径/)
  await assert.rejects(generateNginx({ ...site, directory: '/srv/web\ninclude other.conf;' }), /控制字符/)
  await assert.rejects(generateNginx({ ...site, tls: true }), /证书/)
  await assert.rejects(generateNginx({ mode: 'proxy', serverName: 'localhost', port: 8080, upstream: 'http://example.test/$host' }), /上游/)
})

test('项目服务默认本地生成不请求网络、不读取模型密钥；AI 未配置时仅增强失败', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const project = path.join(root, 'project')
  await fs.mkdir(project)
  await fs.writeFile(path.join(project, 'package.json'), '{"name":"local-nginx-test"}')
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => { throw new Error('本地生成不应请求网络') })
  const decrypt = t.mock.fn(() => { throw new Error('本地生成不应解密 Key') })
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), chooseDirectory: async () => project, secureStore: { available: () => true, encrypt: () => 'opaque-test-key', decrypt } })
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  const request = { root: added.root, mode: 'proxy', serverName: 'localhost', port: 8080, upstream: 'http://127.0.0.1:33211' }
  const draft = await service.invoke('generateNginx', request)
  assert.match(draft.config, /proxy_pass/)
  assert.equal(fetchMock.mock.callCount(), 0)
  await assert.rejects(service.invoke('enhanceNginx', { ...request, config: draft.config, description: '为当前站点启用 gzip' }), /模型/)
  assert.match(draft.config, /proxy_pass/)
  await service.invoke('saveSettings', { scanRoots: [root], apiKey: 'test-secret' })
  assert.match((await service.invoke('generateNginx', request)).config, /proxy_pass/)
  assert.equal(decrypt.mock.callCount(), 0)
  assert.equal(fetchMock.mock.callCount(), 0)
})

test('工作台收藏分组与部署方案按真实项目持久化，刷新不覆盖元数据', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const project = path.join(root, '中文 项目')
  await fs.mkdir(project)
  await fs.writeFile(path.join(project, 'package.json'), JSON.stringify({ name: 'workspace-test', scripts: { build: 'node build.js' } }))
  const options = { dataDirectory: path.join(root, 'data'), chooseDirectory: async () => project }
  let service = await createManagerService(options)
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  const saved = await service.invoke('saveProjectPreferences', { root: added.root, favorite: true, group: '前端业务' })
  assert.equal(saved.favorite, true)
  assert.equal((await service.invoke('refreshProject', { root: added.root })).group, '前端业务')
  await assert.rejects(service.invoke('saveProjectPreferences', { root: added.root, favorite: true, group: '长'.repeat(41) }), /分组/)
  const profile = { directory: 'dist', port: 33221, host: '127.0.0.1', buildScript: 'build' }
  await service.invoke('saveDeploymentProfile', { root: added.root, profile })
  await assert.rejects(service.invoke('saveDeploymentProfile', { root: added.root, profile: { ...profile, directory: '../outside' } }), /项目目录/)
  await assert.rejects(service.invoke('saveDeploymentProfile', { root: added.root, profile: { ...profile, buildScript: 'missing' } }), /脚本/)
  await assert.rejects(service.invoke('saveProjectPreferences', { root, favorite: true, group: '' }), /未经过/)
  await service.dispose()
  service = await createManagerService(options)
  await service.invoke('saveSettings', { scanRoots: [root] })
  const initial = await service.invoke('initialize')
  assert.equal(initial.projects[0].favorite, true)
  assert.equal(initial.projects[0].group, '前端业务')
  assert.deepEqual((await service.invoke('deploymentWorkspace', { root: added.root })).profile, profile)
})

test('一键构建发布记录真实结果，失败保留旧服务，重启不伪造运行状态', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const project = path.join(root, 'project')
  await fs.mkdir(project)
  await fs.writeFile(path.join(project, 'package.json'), JSON.stringify({ scripts: { build: 'node build.js', fail: 'node -e "process.exit(7)"' } }))
  await fs.writeFile(path.join(project, 'build.js'), 'const fs=require("fs");fs.mkdirSync("dist",{recursive:true});fs.writeFileSync("dist/index.html","<h1>pipeline-v1</h1>")')
  const options = { dataDirectory: path.join(root, 'data'), chooseDirectory: async () => project }
  let service = await createManagerService(options)
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  const profile = { directory: 'dist', port: await freePort(), host: '127.0.0.1', buildScript: 'build' }
  const deployed = await service.invoke('deployProject', { root: added.root, profile })
  assert.match(await (await fetch(deployed.url)).text(), /pipeline-v1/)
  let workspace = await service.invoke('deploymentWorkspace', { root: added.root })
  assert.equal(workspace.history[0].state, 'succeeded')
  assert.ok(workspace.history[0].taskId)
  assert.ok(workspace.history[0].finishedAt)
  await assert.rejects(service.invoke('deployProject', { root: added.root, profile: { ...profile, buildScript: 'fail' } }), /构建失败/)
  assert.match(await (await fetch(deployed.url)).text(), /pipeline-v1/)
  workspace = await service.invoke('deploymentWorkspace', { root: added.root })
  assert.equal(workspace.history[0].state, 'failed')
  assert.match(workspace.history[0].error, /7/)
  await service.dispose()
  service = await createManagerService(options)
  workspace = await service.invoke('deploymentWorkspace', { root: added.root })
  assert.equal(workspace.deployment, null)
  assert.deepEqual(workspace.history.map(item => item.state), ['failed', 'succeeded'])
})

test('运行总览只展示登记服务，HTTP 检查使用真实响应且停止后不能检查', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  await fs.writeFile(path.join(root, 'package.json'), '{"name":"runtime-test"}')
  await fs.mkdir(path.join(root, 'dist'))
  await fs.writeFile(path.join(root, 'dist/index.html'), 'runtime-ok')
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), chooseDirectory: async () => root })
  t.after(() => service.dispose())
  const project = await service.invoke('addProject')
  await service.invoke('deployStatic', { root: project.root, directory: 'dist', port: 0, host: '127.0.0.1' })
  let snapshot = await service.invoke('workspaceSnapshot')
  assert.equal(snapshot.deployments.length, 1)
  assert.equal(snapshot.deployments[0].root, project.root)
  assert.ok(snapshot.system.totalMemory > 0)
  assert.ok(snapshot.tasks.every(task => !Object.hasOwn(task, 'output')))
  const healthy = await service.invoke('checkService', { root: project.root, kind: 'static', path: '/' })
  assert.equal(healthy.healthy, true)
  assert.equal(healthy.statusCode, 200)
  assert.ok(healthy.latencyMs >= 0)
  assert.equal((await service.invoke('checkService', { root: project.root, kind: 'static', path: '/missing.js' })).statusCode, 404)
  await assert.rejects(service.invoke('checkService', { root: project.root, kind: 'static', path: 'http://example.test' }), /路径/)
  await assert.rejects(service.invoke('checkService', { root: project.root, kind: 'task', id: 'foreign-task', path: '/' }), /服务/)
  await service.invoke('stopDeployment', { root: project.root })
  snapshot = await service.invoke('workspaceSnapshot')
  assert.equal(snapshot.deployments.length, 0)
  await assert.rejects(service.invoke('checkService', { root: project.root, kind: 'static', path: '/' }), /服务/)
})

test('Node 服务按任务归属登记地址，总览不传日志，隐藏项目仍能检查并停止服务', { timeout: 60000 }, async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  await fs.writeFile(path.join(root, 'package.json'), JSON.stringify({ scripts: { serve: 'node server.js' } }))
  await fs.writeFile(path.join(root, 'server.js'), 'require("http").createServer((req,res)=>{res.writeHead(req.url==="/fail"?503:200);res.end("ok")}).listen(Number(process.env.PORT),process.env.HOST,()=>console.log("NODE_HEALTH_READY"))')
  let readyResolve
  let stoppedResolve
  const ready = new Promise(resolve => { readyResolve = resolve })
  const stopped = new Promise(resolve => { stoppedResolve = resolve })
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), chooseDirectory: async () => root, onEvent: event => {
    if (event.type === 'task' && event.task.output.includes('NODE_HEALTH_READY')) readyResolve()
    if (event.type === 'task' && event.task.state === 'stopped') stoppedResolve()
  } })
  t.after(() => service.dispose())
  const project = await service.invoke('addProject')
  const task = await service.invoke('startScript', { root: project.root, script: 'serve', service: true, port: await freePort(), host: '127.0.0.1' })
  await ready
  const snapshot = await service.invoke('workspaceSnapshot')
  assert.equal(snapshot.tasks[0].url, task.url)
  assert.equal(Object.hasOwn(snapshot.tasks[0], 'output'), false)
  assert.equal((await service.invoke('checkService', { root: project.root, kind: 'task', id: task.id, path: '/' })).healthy, true)
  assert.equal((await service.invoke('checkService', { root: project.root, kind: 'task', id: task.id, path: '/fail' })).statusCode, 503)
  await service.invoke('hideProject', { root: project.root })
  assert.equal((await service.invoke('checkService', { root: project.root, kind: 'task', id: task.id })).healthy, true)
  await service.invoke('stopTask', { root: project.root, id: task.id })
  await stopped
})

test('HTTP 健康检查总超时有界，不跟随重定向且拒绝替换目标', async (t) => {
  const { checkLocalService } = require('./health')
  const server = require('node:http').createServer((request, response) => {
    if (request.url === '/redirect') response.writeHead(302, { Location: 'http://example.test/' }).end()
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => { server.closeAllConnections(); return new Promise(resolve => server.close(resolve)) })
  const port = server.address().port
  const redirected = await checkLocalService(port, '/redirect')
  assert.equal(redirected.statusCode, 302)
  assert.equal(redirected.healthy, false)
  const timedOut = await checkLocalService(port, '/timeout')
  assert.equal(timedOut.healthy, false)
  assert.equal(timedOut.statusCode, null)
  assert.match(timedOut.error, /超时/)
  await assert.rejects(checkLocalService(port, '//example.test'), /路径/)
})

test('部署历史限制为 30 次，重启将未完成发布标记失败并持久化', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  await fs.writeFile(path.join(root, 'package.json'), '{"name":"history-test"}')
  await fs.mkdir(path.join(root, 'dist'))
  await fs.writeFile(path.join(root, 'dist/index.html'), 'history')
  const options = { dataDirectory: path.join(root, 'data'), chooseDirectory: async () => root }
  let service = await createManagerService(options)
  t.after(() => service.dispose())
  const project = await service.invoke('addProject')
  await service.dispose()
  const file = path.join(root, 'data/projects.json')
  const state = JSON.parse(await fs.readFile(file, 'utf8'))
  const profile = { directory: 'dist', port: await freePort(), host: '127.0.0.1', buildScript: '' }
  state.workspaces = [{ root: project.root, favorite: false, group: '', profile, history: Array.from({ length: 30 }, (_, index) => ({ id: `old-${index}`, profile, state: index === 0 ? 'building' : 'succeeded', finishedAt: '' })) }]
  await fs.writeFile(file, JSON.stringify(state))
  service = await createManagerService(options)
  assert.match((await service.invoke('deploymentWorkspace', { root: project.root })).history[0].error, /未完成/)
  assert.equal(JSON.parse(await fs.readFile(file, 'utf8')).workspaces[0].history[0].state, 'failed')
  await service.invoke('deployProject', { root: project.root, profile, skipBuild: true })
  const history = (await service.invoke('deploymentWorkspace', { root: project.root })).history
  assert.equal(history.length, 30)
  assert.equal(history[0].state, 'succeeded')
  assert.equal(history.at(-1).id, 'old-28')
})

// 创建含成功、失败和常驻脚本的真实项目，流程测试不以模拟进程代替执行。
async function workflowFixture(t) {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const project = path.join(root, '中文 项目')
  await fs.mkdir(project)
  await fs.writeFile(path.join(project, 'package.json'), JSON.stringify({ scripts: { first: 'node step.js first', second: 'node step.js second', fail: 'node step.js fail', hold: 'node step.js hold' } }))
  await fs.writeFile(path.join(project, 'step.js'), 'const fs=require("node:fs");const step=process.argv[2];fs.appendFileSync("order.txt",step+"\\n");console.log("STEP_"+step);if(step==="fail")process.exitCode=9;if(step==="hold")setInterval(()=>{},1000)')
  let selectedProject = project
  const options = { dataDirectory: path.join(root, 'data'), chooseDirectory: async () => selectedProject }
  const service = await createManagerService(options)
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  // 模拟系统目录选择器，仍通过正式添加接口登记另一个真实测试项目。
  async function addProject(directory) { selectedProject = directory; return service.invoke('addProject') }
  return { service, options, root: added.root, addProject }
}

// 等待可观察到的真实状态，超时报告最后快照，避免依赖固定启动速度。
async function waitWorkflow(service, root, id, predicate = record => Boolean(record.finishedAt)) {
  const deadline = Date.now() + 20000
  let record
  do {
    record = (await service.invoke('workflowWorkspace', { root })).history.find(item => item.id === id)
    if (record && await predicate(record)) return record
    await new Promise(resolve => setTimeout(resolve, 25))
  } while (Date.now() < deadline)
  assert.fail(`流程未达到预期状态：${JSON.stringify(record)}`)
}

test('流程方案按项目保存、编辑、删除和重启恢复，仅接受真实脚本', async (t) => {
  const { service, options, root } = await workflowFixture(t)
  await assert.rejects(service.invoke('saveWorkflow', { root: path.dirname(root), workflow: { name: '越权', scripts: ['first'] } }), /未经过/)
  for (const workflow of [{ name: '', scripts: ['first'] }, { name: '长'.repeat(41), scripts: ['first'] }, { name: '错误', scripts: [] }, { name: '错误', scripts: ['missing'] }, { name: '错误', scripts: Array(13).fill('first') }]) {
    await assert.rejects(service.invoke('saveWorkflow', { root, workflow }), /流程|脚本/)
  }
  const saved = await service.invoke('saveWorkflow', { root, workflow: { name: '  检查并构建  ', scripts: ['first', 'second'], ignored: '不保存' } })
  assert.deepEqual(Object.keys(saved).sort(), ['id', 'name', 'scripts'])
  assert.equal(saved.name, '检查并构建')
  await service.invoke('saveWorkflow', { root, workflow: { ...saved, name: '新名称' } })
  await assert.rejects(service.invoke('saveWorkflow', { root, workflow: { ...saved, id: 'unknown' } }), /不存在/)
  await service.dispose()
  const restored = await require('./service').createManagerService(options)
  t.after(() => restored.dispose())
  assert.equal((await restored.invoke('workflowWorkspace', { root })).workflows[0].name, '新名称')
  await restored.invoke('deleteWorkflow', { root, id: saved.id })
  assert.deepEqual((await restored.invoke('workflowWorkspace', { root })).workflows, [])
})

test('流程按顺序执行真实脚本，每步保留任务、退出码和日志引用', async (t) => {
  const { service, root } = await workflowFixture(t)
  const profile = await service.invoke('saveWorkflow', { root, workflow: { name: '完整检查', scripts: ['first', 'second'] } })
  const started = await service.invoke('runWorkflow', { root, id: profile.id })
  const result = await waitWorkflow(service, root, started.id)
  assert.equal(result.state, 'succeeded')
  assert.deepEqual(result.steps.map(step => step.state), ['succeeded', 'succeeded'])
  assert.equal(await fs.readFile(path.join(root, 'order.txt'), 'utf8'), 'first\nsecond\n')
  const tasks = await service.invoke('tasks', { root })
  for (const step of result.steps) {
    assert.equal(step.exitCode, 0)
    assert.ok(step.startedAt && step.finishedAt)
    assert.match(tasks.find(task => task.id === step.taskId).output, new RegExp(`STEP_${step.script}`))
  }
  assert.deepEqual((await service.invoke('workflowWorkspace', { root })).history[0], result)
})

test('流程失败立即停止后续步骤，保留真实失败退出码', async (t) => {
  const { service, root } = await workflowFixture(t)
  const profile = await service.invoke('saveWorkflow', { root, workflow: { name: '失败即停', scripts: ['first', 'fail', 'second'] } })
  const started = await service.invoke('runWorkflow', { root, id: profile.id })
  const result = await waitWorkflow(service, root, started.id)
  assert.equal(result.state, 'failed')
  assert.deepEqual(result.steps.map(step => step.state), ['succeeded', 'failed', 'skipped'])
  assert.equal(result.steps[1].exitCode, 9)
  assert.match(result.error, /fail.*9/)
  assert.equal(await fs.readFile(path.join(root, 'order.txt'), 'utf8'), 'first\nfail\n')
})

test('流程运行互斥、禁止编辑删除，隐藏后仍能停止且不启动下一步', async (t) => {
  const { service, root } = await workflowFixture(t)
  const profile = await service.invoke('saveWorkflow', { root, workflow: { name: '可停止', scripts: ['hold', 'second'] } })
  const started = await service.invoke('runWorkflow', { root, id: profile.id })
  await waitWorkflow(service, root, started.id, async record => record.steps[0].taskId && (await service.invoke('tasks', { root })).some(task => task.output.includes('STEP_hold')))
  await assert.rejects(service.invoke('runWorkflow', { root, id: profile.id }), /正在运行/)
  await assert.rejects(service.invoke('saveWorkflow', { root, workflow: profile }), /正在运行/)
  await assert.rejects(service.invoke('deleteWorkflow', { root, id: profile.id }), /正在运行/)
  await service.invoke('hideProject', { root })
  assert.equal(await service.invoke('stopWorkflow', { root, id: started.id }), true)
  await service.invoke('addProject')
  const result = await waitWorkflow(service, root, started.id)
  assert.equal(result.state, 'stopped')
  assert.deepEqual(result.steps.map(step => step.state), ['stopped', 'skipped'])
  assert.equal(await fs.readFile(path.join(root, 'order.txt'), 'utf8'), 'hold\n')
})

test('流程拒绝跨项目停止，单步从任务区停止时整条流程结束', async (t) => {
  const { service, root, addProject } = await workflowFixture(t)
  const other = path.join(path.dirname(root), 'other')
  await fs.mkdir(other)
  await fs.writeFile(path.join(other, 'package.json'), '{"name":"other"}')
  const otherProject = await addProject(other)
  const profile = await service.invoke('saveWorkflow', { root, workflow: { name: '任务停止', scripts: ['hold', 'second'] } })
  const started = await service.invoke('runWorkflow', { root, id: profile.id })
  const running = await waitWorkflow(service, root, started.id, async record => record.steps[0].taskId && (await service.invoke('tasks', { root })).some(task => task.output.includes('STEP_hold')))
  await assert.rejects(service.invoke('stopWorkflow', { root: path.dirname(root), id: started.id }), /未经过/)
  await assert.rejects(service.invoke('stopWorkflow', { root: otherProject.root, id: started.id }), /不属于/)
  await service.invoke('stopTask', { root, id: running.steps[0].taskId })
  const result = await waitWorkflow(service, root, started.id)
  assert.equal(result.state, 'stopped')
  assert.equal(result.steps[1].state, 'skipped')
  assert.equal(await service.invoke('stopWorkflow', { root, id: started.id }), false)
})

test('流程再次运行前重查脚本，关闭服务等待停止并保存最终结果', async (t) => {
  const { service, options, root } = await workflowFixture(t)
  const profile = await service.invoke('saveWorkflow', { root, workflow: { name: '关闭检查', scripts: ['hold', 'second'] } })
  await fs.writeFile(path.join(root, 'package.json'), JSON.stringify({ scripts: { second: 'node step.js second' } }))
  await assert.rejects(service.invoke('runWorkflow', { root, id: profile.id }), /脚本/)
  await fs.writeFile(path.join(root, 'package.json'), JSON.stringify({ scripts: { hold: 'node step.js hold', second: 'node step.js second' } }))
  const started = await service.invoke('runWorkflow', { root, id: profile.id })
  await waitWorkflow(service, root, started.id, async record => record.steps[0].taskId && (await service.invoke('tasks', { root })).some(task => task.output.includes('STEP_hold')))
  await service.dispose()
  const restored = await require('./service').createManagerService(options)
  t.after(() => restored.dispose())
  const result = (await restored.invoke('workflowWorkspace', { root })).history[0]
  assert.equal(result.state, 'stopped')
  assert.ok(result.finishedAt)
  assert.equal(result.steps[1].state, 'skipped')
  assert.deepEqual(await restored.invoke('tasks', { root }), [])
})

test('流程重启恢复中断步骤，历史只保留最近 30 次且方案最多 20 个', async (t) => {
  const { service, options, root } = await workflowFixture(t)
  let profile
  for (let index = 0; index < 20; index++) profile = await service.invoke('saveWorkflow', { root, workflow: { name: `流程${index}`, scripts: ['first'] } })
  await assert.rejects(service.invoke('saveWorkflow', { root, workflow: { name: '超限', scripts: ['first'] } }), /20/)
  await service.dispose()
  const file = path.join(options.dataDirectory, 'projects.json')
  const state = JSON.parse(await fs.readFile(file, 'utf8'))
  state.workspaces[0].workflowHistory = Array.from({ length: 30 }, (_, index) => ({ id: `old-${index}`, workflowId: profile.id, name: profile.name, state: index === 0 ? 'running' : 'succeeded', startedAt: '', finishedAt: '', error: '', steps: [{ script: 'first', state: index === 0 ? 'running' : 'succeeded', taskId: '', exitCode: null, startedAt: '', finishedAt: '' }, { script: 'second', state: 'pending', taskId: '', exitCode: null, startedAt: '', finishedAt: '' }] }))
  await fs.writeFile(file, JSON.stringify(state))
  const restored = await require('./service').createManagerService(options)
  t.after(() => restored.dispose())
  const recovered = (await restored.invoke('workflowWorkspace', { root })).history[0]
  assert.equal(recovered.state, 'failed')
  assert.match(recovered.error, /未完成/)
  assert.equal(recovered.steps[0].state, 'failed')
  assert.equal(recovered.steps[1].state, 'skipped')
  assert.equal(JSON.parse(await fs.readFile(file, 'utf8')).workspaces[0].workflowHistory[0].state, 'failed')
  const started = await restored.invoke('runWorkflow', { root, id: profile.id })
  await waitWorkflow(restored, root, started.id)
  const history = (await restored.invoke('workflowWorkspace', { root })).history
  assert.equal(history.length, 30)
  assert.equal(history.at(-1).id, 'old-28')
})

test('流程在第一步创建前取消时不会执行脚本或生成后台任务', async (t) => {
  const { service, root } = await workflowFixture(t)
  const profile = await service.invoke('saveWorkflow', { root, workflow: { name: '立即取消', scripts: ['hold', 'second'] } })
  const started = await service.invoke('runWorkflow', { root, id: profile.id })
  await service.invoke('stopWorkflow', { root, id: started.id })
  const result = await waitWorkflow(service, root, started.id)
  assert.equal(result.state, 'stopped')
  assert.ok(result.steps.every(step => step.state === 'skipped' || step.state === 'stopped'))
  assert.deepEqual(await service.invoke('tasks', { root }), [])
  await assert.rejects(fs.access(path.join(root, 'order.txt')), { code: 'ENOENT' })
})

test('Windows 任务根进程退出后不遗留继承日志管道的子进程', { skip: process.platform !== 'win32', timeout: 15000 }, async (t) => {
  const { createTaskManager } = require('./tasks')
  const root = await fixture(t)
  await fs.writeFile(path.join(root, 'leaf.js'), 'setTimeout(()=>{},60000)')
  await fs.writeFile(path.join(root, 'parent.js'), 'const {spawn}=require("node:child_process");const fs=require("node:fs");const child=spawn(process.execPath,["leaf.js"],{detached:true,stdio:["ignore","inherit","inherit"]});fs.writeFileSync("child-pid.txt",String(child.pid));child.unref();process.exit(0)')
  const manager = createTaskManager()
  // 旧实现失败时也只结束本用例创建、尚未自行退出的子进程。
  t.after(async () => {
    const pid = Number(await fs.readFile(path.join(root, 'child-pid.txt'), 'utf8').catch(() => '0'))
    if (pid) { try { process.kill(pid) } catch {} }
    manager.dispose()
  })
  const task = manager.start(root, process.execPath, ['parent.js'], { label: '根进程退出验证' })
  let timer
  try {
    const result = await Promise.race([manager.wait(task.id), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('根进程已退出，但派生进程仍占用日志管道')), 7000) })])
    assert.equal(result.state, 'succeeded')
    const pid = Number(await fs.readFile(path.join(root, 'child-pid.txt'), 'utf8'))
    assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' })
  } finally { clearTimeout(timer) }
})

test('Windows npm 任务在启动阶段停止、重复停止和退出清理均有界', { skip: process.platform !== 'win32', timeout: 30000 }, async (t) => {
  const { createTaskManager } = require('./tasks')
  const root = await fixture(t)
  await fs.writeFile(path.join(root, 'package.json'), JSON.stringify({ scripts: { hold: 'node -e "setTimeout(()=>{},10000)"' } }))
  const manager = createTaskManager()
  t.after(() => manager.dispose())
  for (const delay of [0, 30, 150]) {
    const task = await manager.startScript(root, { script: 'hold' })
    if (delay) await new Promise(resolve => setTimeout(resolve, delay))
    assert.equal(manager.stop(task.id), true)
    assert.equal(manager.stop(task.id), false)
    let timer
    try {
      const result = await Promise.race([manager.wait(task.id), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('启动阶段停止未释放进程树')), 7000) })])
      assert.equal(result.state, 'stopped')
    } finally { clearTimeout(timer) }
  }
})

test('Windows 任务保留 PATH 命令、中文日志、特殊参数、工作目录和环境变量', { skip: process.platform !== 'win32' }, async (t) => {
  const { createTaskManager } = require('./tasks')
  const root = await fixture(t)
  const manager = createTaskManager()
  t.after(() => manager.dispose())
  const args = ['中文 空格', 'a"b', 'C:\\末尾\\', '']
  const task = manager.start(root, 'node', ['-e', 'process.stdout.write(JSON.stringify({args:process.argv.slice(1),cwd:process.cwd(),value:process.env.MANAGER_TEST_VALUE}));process.stderr.write("标准错误中文");process.exitCode=7', ...args], { label: '参数验证', env: { MANAGER_TEST_VALUE: '中文环境值' } })
  const result = await manager.wait(task.id)
  assert.equal(result.exitCode, 7)
  assert.equal(result.state, 'failed')
  assert.match(result.output, /标准错误中文/)
  const data = JSON.parse(result.output.replace('标准错误中文', ''))
  assert.deepEqual(data.args, args)
  assert.equal(data.cwd, root)
  assert.equal(data.value, '中文环境值')
})

test('Windows 任务停止覆盖持续派生的脱离控制台子进程，且不误停其他任务', { skip: process.platform !== 'win32', timeout: 20000 }, async (t) => {
  const { createTaskManager } = require('./tasks')
  const root = await fixture(t)
  await fs.writeFile(path.join(root, 'leaf.js'), 'setInterval(()=>{},1000)')
  await fs.writeFile(path.join(root, 'tree.js'), 'const {spawn}=require("node:child_process");const fs=require("node:fs");function leaf(){const child=spawn(process.execPath,["leaf.js"],{detached:true,stdio:["ignore","inherit","inherit"]});fs.appendFileSync("pids.txt",String(child.pid)+"\\n")}leaf();console.log("TREE_READY");setInterval(leaf,10)')
  let guardReadyResolve
  let treeReadyResolve
  const guardReady = new Promise(resolve => { guardReadyResolve = resolve })
  const treeReady = new Promise(resolve => { treeReadyResolve = resolve })
  // 通过真实输出确认命令已启动，停止时进程仍在持续派生后代。
  const manager = createTaskManager({ onEvent: event => {
    if (event.task.output.includes('GUARD_READY')) guardReadyResolve()
    if (event.task.output.includes('TREE_READY')) treeReadyResolve()
  } })
  // 即使用例失败，也等待本用例持有的任务组真实退出后再清理目录。
  t.after(async () => { manager.dispose(); await Promise.all(manager.list().map(task => manager.wait(task.id))) })
  const guard = manager.start(root, process.execPath, ['-e', 'console.log("GUARD_READY");setInterval(()=>{},1000)'], { label: '独立保留任务' })
  await guardReady
  const tree = manager.start(root, process.execPath, ['tree.js'], { label: '派生竞态任务' })
  await treeReady
  assert.equal(manager.stop(tree.id), true)
  assert.equal((await manager.wait(tree.id)).state, 'stopped')
  const pids = (await fs.readFile(path.join(root, 'pids.txt'), 'utf8')).trim().split('\n').map(Number)
  assert.ok(pids.length)
  for (const pid of pids) assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' })
  assert.equal(manager.list(root).find(task => task.id === guard.id).state, 'running')
  manager.stop(guard.id)
  assert.equal((await manager.wait(guard.id)).state, 'stopped')
})

test('完整扫描清理已消失的项目并通知界面，扫描范围外的手动项目保留', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const scope = path.join(root, 'scope')
  const keep = path.join(scope, 'keep-project')
  const gone = path.join(scope, 'gone-project')
  const manual = path.join(root, 'outside', 'manual-project')
  for (const folder of [keep, gone, manual]) {
    await fs.mkdir(folder, { recursive: true })
    await fs.writeFile(path.join(folder, 'package.json'), '{"name":"demo"}')
  }
  const previousScanRoots = process.env.PROJECT_MANAGER_SCAN_ROOTS
  process.env.PROJECT_MANAGER_SCAN_ROOTS = JSON.stringify([scope])
  t.after(() => { if (previousScanRoots === undefined) delete process.env.PROJECT_MANAGER_SCAN_ROOTS; else process.env.PROJECT_MANAGER_SCAN_ROOTS = previousScanRoots })
  const removals = []
  let scanDone
  const scanFinished = new Promise(resolve => { scanDone = resolve })
  const choices = [keep, gone, manual]
  const service = await createManagerService({
    dataDirectory: path.join(root, 'data'),
    chooseDirectory: async () => choices.shift() || root,
    onEvent: event => {
      if (event.type === 'projectRemoved') removals.push(event.root)
      if (event.type === 'scan' && event.running === false) scanDone()
    }
  })
  t.after(() => service.dispose())
  await service.invoke('initialize')
  for (let index = 0; index < 3; index++) await service.invoke('addProject')
  await fs.rm(gone, { recursive: true, force: true })
  await service.invoke('scan')
  await scanFinished
  const roots = (await service.invoke('initialize')).projects.map(project => project.root)
  assert.ok(roots.includes(keep), '仍存在的项目应保留')
  assert.ok(roots.includes(manual), '扫描范围外的手动项目应保留')
  assert.ok(!roots.includes(gone), '已消失的项目应从清单清理')
  assert.deepEqual(removals, [gone])
})

test('项目清单损坏时保留现场文件并从空清单恢复启动', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  const dataDirectory = path.join(root, 'data')
  await fs.mkdir(dataDirectory, { recursive: true })
  await fs.writeFile(path.join(dataDirectory, 'projects.json'), '{ 损坏的清单内容')
  const service = await createManagerService({ dataDirectory })
  t.after(() => service.dispose())
  const initial = await service.invoke('initialize')
  assert.equal(initial.projects.length, 0)
  const files = await fs.readdir(dataDirectory)
  assert.ok(files.some(name => name.startsWith('projects.json.corrupt-')), '损坏的清单应保留现场')
})

test('同一端口切换本机与局域网绑定可直接重新部署，并返回局域网地址', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  await fs.mkdir(path.join(root, 'dist'))
  await fs.writeFile(path.join(root, 'dist', 'index.html'), 'host-switch')
  const port = await freePort()
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), chooseDirectory: async () => root })
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  await service.invoke('deployStatic', { root: added.root, directory: 'dist', port, host: '127.0.0.1' })
  const switched = await service.invoke('deployStatic', { root: added.root, directory: 'dist', port, host: '0.0.0.0' })
  assert.equal(switched.host, '0.0.0.0')
  assert.equal(switched.port, port)
  assert.ok(Array.isArray(switched.lanUrls))
  const response = await fetch(`http://127.0.0.1:${port}/`)
  assert.match(await response.text(), /host-switch/)
})

test('端口被其他项目的部署占用时报出占用项目且原服务不受影响', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  for (const name of ['occupier-a', 'occupier-b']) {
    const folder = path.join(root, name)
    await fs.mkdir(folder)
    await fs.writeFile(path.join(folder, 'package.json'), JSON.stringify({ name }))
    await fs.mkdir(path.join(folder, 'dist'))
    await fs.writeFile(path.join(folder, 'dist', 'index.html'), name)
  }
  const port = await freePort()
  const choices = [path.join(root, 'occupier-a'), path.join(root, 'occupier-b')]
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), chooseDirectory: async () => choices.shift() })
  t.after(() => service.dispose())
  const first = await service.invoke('addProject')
  await service.invoke('deployStatic', { root: first.root, directory: 'dist', port, host: '127.0.0.1' })
  const second = await service.invoke('addProject')
  await assert.rejects(
    service.invoke('deployStatic', { root: second.root, directory: 'dist', port, host: '127.0.0.1' }),
    /已被项目「occupier-a」的部署占用/
  )
  assert.match(await (await fetch(`http://127.0.0.1:${port}/`)).text(), /occupier-a/)
})

test('隐藏仍有运行部署的项目需要确认，取消时清单保持不变', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  await fs.mkdir(path.join(root, 'dist'))
  await fs.writeFile(path.join(root, 'dist', 'index.html'), 'hide-check')
  let confirmAnswer = false
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), chooseDirectory: async () => root, confirm: async () => confirmAnswer })
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  const port = await freePort()
  await service.invoke('deployStatic', { root: added.root, directory: 'dist', port, host: '127.0.0.1' })
  assert.deepEqual(await service.invoke('hideProject', { root: added.root }), { cancelled: true })
  assert.equal((await service.invoke('initialize')).projects.length, 1)
  confirmAnswer = true
  assert.equal(await service.invoke('hideProject', { root: added.root }), true)
  assert.equal((await service.invoke('initialize')).projects.length, 0)
})

test('Dockerfile 内容一致时静默成功，内容不同时确认后才覆盖', async (t) => {
  const { createManagerService } = require('./service')
  const root = await fixture(t)
  for (const name of ['dist', 'dist2']) {
    await fs.mkdir(path.join(root, name))
    await fs.writeFile(path.join(root, name, 'index.html'), `content-${name}`)
  }
  let confirmAnswer = false
  const service = await createManagerService({ dataDirectory: path.join(root, 'data'), chooseDirectory: async () => root, confirm: async () => confirmAnswer })
  t.after(() => service.dispose())
  const added = await service.invoke('addProject')
  const first = await service.invoke('saveDockerfile', { root: added.root, directory: 'dist' })
  const again = await service.invoke('saveDockerfile', { root: added.root, directory: 'dist' })
  assert.equal(again.file, first.file)
  assert.deepEqual(await service.invoke('saveDockerfile', { root: added.root, directory: 'dist2' }), { cancelled: true })
  const unchanged = await fs.readFile(path.join(added.root, '.local-manager', 'Dockerfile'), 'utf8')
  assert.equal(unchanged, first.config)
  confirmAnswer = true
  const overwritten = await service.invoke('saveDockerfile', { root: added.root, directory: 'dist2' })
  assert.match(await fs.readFile(path.join(added.root, '.local-manager', 'Dockerfile'), 'utf8'), /dist2/)
  assert.notEqual(overwritten.config, first.config)
})

test('提交历史整页时不再显示空的下一页', async (t) => {
  const { readGit } = require('./git')
  const root = await fixture(t)
  await fs.mkdir(root)
  git(root, 'init')
  for (let index = 0; index < 30; index++) git(root, 'commit', '--allow-empty', '-m', `提交 ${index + 1}`)
  const fullPage = await readGit(root)
  assert.equal(fullPage.history.length, 30)
  assert.equal(fullPage.hasMore, false)
  git(root, 'commit', '--allow-empty', '-m', '提交 31')
  const more = await readGit(root)
  assert.equal(more.history.length, 30)
  assert.equal(more.hasMore, true)
  assert.equal((await readGit(root, { skip: 30 })).history.length, 1)
})

test('模型子进程退出后自动重建，停止后不再重建', async (t) => {
  const { EventEmitter } = require('node:events')
  const { startModelClient } = require('./model-client')
  const children = []
  const fork = () => {
    const child = new EventEmitter()
    child.pid = 100 + children.length
    child.kill = () => child.emit('exit', 1)
    child.postMessage = () => {}
    children.push(child)
    return child
  }
  const client = startModelClient({ fork }, process.cwd())
  t.after(() => client.stop())
  children[0].emit('exit', 1)
  await assert.rejects(client.enhance({}, {}), /模型服务已退出/)
  assert.equal(children.length, 2, '失败的子进程应在下次调用时重建')
  children[1].postMessage = data => children[1].emit('message', { type: 'model:result', id: data.id, ok: true, value: 'recovered' })
  children[1].emit('message', { type: 'model:ready' })
  assert.equal(await client.enhance({}, {}), 'recovered')
  client.stop()
  await assert.rejects(client.enhance({}, {}), /模型服务已停止/)
})
