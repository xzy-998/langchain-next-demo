const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const vm = require('node:vm')

// 工作台普通启动只准备自身依赖，不能因业务依赖缺失而隐式安装或改写锁文件。
async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'setup-entry-isolation-'))
  const workbench = path.join(directory, 'workbench')
  const business = path.join(directory, 'business')
  const installed = []
  try {
    for (const root of [workbench, path.join(workbench, 'vue3-frontend'), business]) {
      await fsp.mkdir(root, { recursive: true })
      await fsp.writeFile(path.join(root, 'package.json'), '{"name":"fixture"}')
    }
    await fsp.mkdir(path.join(workbench, 'node_modules', 'electron'), { recursive: true })
    await fsp.mkdir(path.join(workbench, 'vue3-frontend', 'node_modules', 'vite'), { recursive: true })
    await fsp.writeFile(path.join(business, 'package-lock.json'), '用户原锁文件')
    const filename = require.resolve('./setup-project')
    const sandbox = {
      module: { exports: {} }, __dirname: path.join(workbench, 'scripts'), process,
      console: { log: () => {} },
      // 仅替换安装进程边界与项目选择；目录检测和入口逻辑使用真实实现。
      require: (name) => name === 'child_process' ? {
        spawnSync: (_command, _args, options) => { installed.push(options.cwd); return { status: 0 } }
      } : name === '../workbench/project/project-config' ? {
        getProjectName: () => 'business', getProjectRoot: () => business
      } : require(name)
    }
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), sandbox, { filename })
    assert.equal(sandbox.module.exports.ensureWorkbenchDependencies(), false, '业务依赖缺失不能触发普通启动自动安装')
    assert.deepEqual(installed, [])
    await fsp.rm(path.join(workbench, 'vue3-frontend', 'node_modules'), { recursive: true })
    assert.equal(sandbox.module.exports.ensureWorkbenchDependencies(), true)
    assert.deepEqual(installed, [path.join(workbench, 'vue3-frontend')], '只自动准备工作台自身缺失的依赖')
    assert.equal(await fsp.readFile(path.join(business, 'package-lock.json'), 'utf8'), '用户原锁文件')
    // 明确选择安装依赖的入口保留原行为，普通启动不再隐式调用它。
    installed.length = 0
    sandbox.module.exports.setupProject()
    assert.deepEqual(installed, [workbench, path.join(workbench, 'vue3-frontend'), business])
  } finally {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('setup-project.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
