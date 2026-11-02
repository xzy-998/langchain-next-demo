const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { withProjectWorkspace, getProjectExecutionRoot, getSourceProjectRoot, getProjectWorkspaceRoot } = require('./project-workspace')
const { createBuildOrchestrator } = require('./build-orchestrator')
const { createSourceContentFingerprint } = require('./build-cache')
const { resolvePackageManagerCommand } = require('../nsis/frontend-build-command')

// 在临时样本内验证副本不包含 Git、依赖不共享且嵌套/子进程不再复制。
async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'project-workspace-test-'))
  const root = path.join(directory, '业务 项目')
  const external = path.join(directory, 'external')
  let executionRoot
  try {
    await fsp.mkdir(path.join(root, 'node_modules', 'real'), { recursive: true })
    await fsp.mkdir(path.join(root, '.git'), { recursive: true })
    await fsp.mkdir(path.join(root, 'node_modules', '.cache'), { recursive: true })
    await fsp.mkdir(external)
    await fsp.writeFile(path.join(root, 'package.json'), '{"name":"business"}')
    await fsp.writeFile(path.join(root, '.git', 'HEAD'), 'ref: refs/heads/master')
    await fsp.writeFile(path.join(root, 'node_modules', 'real', 'index.js'), 'original')
    await fsp.writeFile(path.join(external, 'index.js'), 'external original')
    await fsp.symlink(path.join(root, 'node_modules', 'real'), path.join(root, 'node_modules', 'alias'), process.platform === 'win32' ? 'junction' : 'dir')
    await fsp.symlink(external, path.join(root, 'external'), process.platform === 'win32' ? 'junction' : 'dir')
    await withProjectWorkspace(root, async (workspaceRoot) => {
      executionRoot = workspaceRoot
      assert.notEqual(workspaceRoot, root)
      assert.equal(path.basename(workspaceRoot), path.basename(root))
      assert.equal(getProjectExecutionRoot(root), workspaceRoot)
      assert.equal(getSourceProjectRoot(workspaceRoot), root)
      assert.equal(await fsp.stat(path.join(workspaceRoot, '.git')).then(() => true, () => false), false)
      assert.equal(await fsp.stat(path.join(workspaceRoot, 'node_modules', '.cache')).then(() => true, () => false), false)
      await fsp.writeFile(path.join(workspaceRoot, 'node_modules', 'alias', 'index.js'), 'changed copy')
      await fsp.writeFile(path.join(workspaceRoot, 'external', 'index.js'), 'changed external copy')
      assert.equal(await fsp.readFile(path.join(root, 'node_modules', 'real', 'index.js'), 'utf8'), 'original')
      assert.equal(await fsp.readFile(path.join(external, 'index.js'), 'utf8'), 'external original')
      await withProjectWorkspace(root, async (nestedRoot) => assert.equal(nestedRoot, workspaceRoot))
      await withProjectWorkspace(workspaceRoot, async (nestedRoot) => assert.equal(nestedRoot, workspaceRoot))
      const child = spawnSync(process.execPath, ['-e', `const {withProjectWorkspace,getSourceProjectRoot,getProjectExecutionRoot}=require(${JSON.stringify(require.resolve('./project-workspace'))});withProjectWorkspace(process.argv[1],root=>console.log(JSON.stringify({root,source:getSourceProjectRoot(root),mapped:getProjectExecutionRoot(getSourceProjectRoot(root))})))`, workspaceRoot], { encoding: 'utf8' })
      assert.equal(child.status, 0, child.stderr)
      assert.deepEqual(JSON.parse(child.stdout), { root: workspaceRoot, source: root, mapped: workspaceRoot })
    })
    assert.equal(await fsp.stat(executionRoot).then(() => true, () => false), false)
    assert.equal(getProjectExecutionRoot(root), root)
    const controller = new AbortController()
    let callbackRan = false
    await assert.rejects(withProjectWorkspace(root, () => { callbackRan = true }, {
      signal: controller.signal,
      // 模拟用户在准备副本时取消，不能执行后续任务。
      onProgress: () => controller.abort()
    }), (error) => error.code === 'build-cancelled')
    assert.equal(callbackRan, false)
    assert.equal(await fsp.readFile(path.join(root, '.git', 'HEAD'), 'utf8'), 'ref: refs/heads/master')

    // 子项目需要同仓库共享文件和已安装的包管理器，不能复制后改用全局版本。
    const repository = path.join(directory, '多项目仓库')
    const project = path.join(repository, 'apps', 'web')
    await fsp.mkdir(project, { recursive: true })
    await fsp.mkdir(path.join(repository, '.git'))
    await fsp.mkdir(path.join(repository, 'node_modules', '.bin'), { recursive: true })
    await fsp.writeFile(path.join(repository, 'package.json'), '{"name":"repository"}')
    await fsp.writeFile(path.join(project, 'package.json'), '{"name":"web"}')
    await fsp.writeFile(path.join(repository, 'shared.js'), 'shared original')
    const nestedProject = path.join(project, 'business')
    await fsp.mkdir(nestedProject)
    await fsp.mkdir(path.join(repository, 'scripts'))
    await fsp.writeFile(path.join(nestedProject, 'package.json'), '{"name":"business"}')
    await fsp.writeFile(path.join(repository, 'scripts', 'shared.cjs'), 'module.exports = "仓库共享脚本"')
    await fsp.writeFile(path.join(nestedProject, 'config.cjs'), "module.exports = require('../../../scripts/shared.cjs')")
    const managerName = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
    await fsp.writeFile(path.join(repository, 'node_modules', '.bin', managerName), 'installed manager')
    const initialFingerprint = await createSourceContentFingerprint(project)
    await withProjectWorkspace(project, async (workspaceRoot) => {
      const copiedRepository = path.resolve(workspaceRoot, '../..')
      assert.equal(await fsp.readFile(path.join(copiedRepository, 'shared.js'), 'utf8'), 'shared original')
      assert.equal(await fsp.stat(path.join(copiedRepository, '.git')).catch(() => null), null)
      const manager = path.resolve(workspaceRoot, resolvePackageManagerCommand('pnpm', workspaceRoot))
      assert.equal(manager, path.join(copiedRepository, 'node_modules', '.bin', managerName))
      assert.equal(await createSourceContentFingerprint(workspaceRoot), initialFingerprint, '副本摘要必须纳入仓库共享源码')
      const copiedNestedProject = path.join(workspaceRoot, 'business')
      // 副本中的子项目继续使用同一仓库目录，跨进程也不能因缺少 Git 而只复制子目录。
      await withProjectWorkspace(copiedNestedProject, async (nestedRoot) => {
        assert.equal(nestedRoot, copiedNestedProject, '副本中的子项目不得再次复制并丢失仓库边界')
        assert.equal(getSourceProjectRoot(nestedRoot), nestedProject)
        assert.equal(getProjectExecutionRoot(nestedProject), copiedNestedProject)
        assert.equal(getProjectWorkspaceRoot(nestedRoot), copiedRepository)
        assert.equal(require(path.join(nestedRoot, 'config.cjs')), '仓库共享脚本')
      })
      const nestedChild = spawnSync(process.execPath, ['-e', `const {withProjectWorkspace,getSourceProjectRoot,getProjectWorkspaceRoot}=require(${JSON.stringify(require.resolve('./project-workspace'))});withProjectWorkspace(process.argv[1],root=>console.log(JSON.stringify({root,source:getSourceProjectRoot(root),repository:getProjectWorkspaceRoot(root),shared:require(root+'/config.cjs')}))).catch(error=>{console.error(error);process.exitCode=1})`, copiedNestedProject], { encoding: 'utf8', windowsHide: true, timeout: 20000 })
      assert.equal(nestedChild.status, 0, nestedChild.stderr)
      assert.deepEqual(JSON.parse(nestedChild.stdout), { root: copiedNestedProject, source: nestedProject, repository: copiedRepository, shared: '仓库共享脚本' })
      await fsp.writeFile(path.join(repository, 'shared.js'), '用户在复制完成后编辑')
      // 编排器应记录本次副本的实际输入，不能把用户稍后的编辑误记为已构建。
      const orchestrator = createBuildOrchestrator({
        diagnostics: async () => ({ status: 'passed' }), install: async () => {}, businessBuild: async () => {},
        packageBuild: async () => {}, sign: async () => {}, validate: async () => ({ status: 'passed' })
      })
      const result = await orchestrator.start({ project: { root: project }, profile: {} })
      assert.equal(result.request.profile.sourceContentFingerprint, initialFingerprint)
      assert.notEqual(await createSourceContentFingerprint(project), initialFingerprint)
      await fsp.writeFile(manager, '副本包管理器修改')
      assert.equal(await fsp.readFile(path.join(repository, 'node_modules', '.bin', managerName), 'utf8'), 'installed manager')
    })

    // 绝对输出路径不会随 cwd 改变，必须在执行前拒绝，不能让构建写回原项目。
    const escapedOutput = path.join(root, 'generated-output')
    await fsp.writeFile(path.join(root, 'vue.config.js'), `module.exports = { outputDir: ${JSON.stringify(escapedOutput)} }`)
    let escapedBuildRan = false
    await assert.rejects(withProjectWorkspace(root, async (workspaceRoot) => {
      escapedBuildRan = true
      const child = spawnSync(process.execPath, ['-e', "const fs=require('node:fs');fs.mkdirSync(require('./vue.config.js').outputDir,{recursive:true})"], { cwd: workspaceRoot, encoding: 'utf8' })
      assert.equal(child.status, 0, child.stderr)
    }), (error) => error.code === 'unsafe-build-output')
    assert.equal(escapedBuildRan, false, '不安全输出必须在业务命令执行前阻止')
    assert.equal(await fsp.stat(escapedOutput).catch(() => null), null)
    await fsp.writeFile(path.join(root, 'vue.config.js'), "module.exports = { outputDir: '../outside-project' }")
    await assert.rejects(withProjectWorkspace(root, () => { escapedBuildRan = true }), (error) => error.code === 'unsafe-build-output')
    assert.equal(escapedBuildRan, false)
    await fsp.writeFile(path.join(root, 'vue.config.js'), "module.exports = { outputDir: 'dist' }")
    await withProjectWorkspace(root, async (workspaceRoot) => {
      // 下游再次调用入口时也检查当前副本，不能利用已建立的映射绕过输出校验。
      await fsp.writeFile(path.join(workspaceRoot, 'vue.config.js'), `module.exports = { outputDir: ${JSON.stringify(escapedOutput)} }`)
      await assert.rejects(withProjectWorkspace(root, () => { escapedBuildRan = true }), (error) => error.code === 'unsafe-build-output')
      assert.equal(escapedBuildRan, false)
    })
    await fsp.writeFile(path.join(project, 'vue.config.js'), "module.exports = { outputDir: '../../generated' }")
    await withProjectWorkspace(project, async (workspaceRoot) => {
      await fsp.mkdir(path.resolve(workspaceRoot, '../../generated'))
      assert.equal(await fsp.stat(path.join(repository, 'generated')).catch(() => null), null, '仓库内的相对输出仍只写入副本')
    })

    // 异常清理不得回写快照：原项目的编辑、新增、删除及 Git 状态都应保留。
    const userFile = path.join(root, 'user.txt')
    await fsp.writeFile(userFile, '原有内容')
    await assert.rejects(withProjectWorkspace(root, async (workspaceRoot) => {
      executionRoot = workspaceRoot
      await fsp.writeFile(path.join(workspaceRoot, 'user.txt'), '构建修改')
      await fsp.writeFile(path.join(root, 'package.json'), '{"name":"用户新版本"}')
      await fsp.writeFile(path.join(root, 'new.txt'), '用户新文件')
      await fsp.rm(userFile)
      throw new Error('模拟构建异常')
    }), /模拟构建异常/)
    assert.equal(await fsp.stat(executionRoot).catch(() => null), null)
    assert.equal(await fsp.readFile(path.join(root, 'package.json'), 'utf8'), '{"name":"用户新版本"}')
    assert.equal(await fsp.readFile(path.join(root, 'new.txt'), 'utf8'), '用户新文件')
    assert.equal(await fsp.stat(userFile).catch(() => null), null)
    assert.equal(await fsp.readFile(path.join(root, '.git', 'HEAD'), 'utf8'), 'ref: refs/heads/master')
  } finally {
    // 只删除本测试在系统临时目录中新建的样本。
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('project-workspace.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
