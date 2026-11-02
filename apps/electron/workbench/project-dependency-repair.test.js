const assert = require('assert')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { createInstallCommand, createRebuildCommand, inspectNodeModules, resolvePackageManager } = require('./project-dependency-repair')
const { withProjectMutationGuard, prepareProjectDependencies } = require('./project-mutation-guard')

// 为临时项目写入包配置和依赖元信息。
const writeJson = async (filePath, value) => {
  await fsp.mkdir(path.dirname(filePath), { recursive: true })
  await fsp.writeFile(filePath, JSON.stringify(value, null, 2))
}

// 验证构建期间临时生成或改写的 node_modules 会在流程结束后恢复原状。
const testNodeModulesRestore = async () => {
  // 原始依赖状态分别为不存在和已安装；结果分别为成功、失败和取消。
  for (const hadOriginal of [false, true]) {
    for (const outcome of ['success', 'failure', 'cancelled']) {
      const projectRoot = await fsp.mkdtemp(path.join(__dirname, '.tmp-dependency-restore-'))
      try {
        await writeJson(path.join(projectRoot, 'package.json'), { name: 'original-project' })
        await fsp.writeFile(path.join(projectRoot, 'cnpm-lock.yaml'), 'original-lock')
        await fsp.mkdir(path.join(projectRoot, 'src'))
        // 已安装场景须保留原始依赖，同时保证构建期间依赖可用。
        if (hadOriginal) await writeJson(path.join(projectRoot, 'node_modules', 'original', 'package.json'), { name: 'original' })
        const task = withProjectMutationGuard(projectRoot, async () => {
          if (hadOriginal) {
            assert.equal(JSON.parse(await fsp.readFile(path.join(projectRoot, 'node_modules', 'original', 'package.json'), 'utf8')).name, 'original', '构建期间须复用原有依赖')
            await writeJson(path.join(projectRoot, 'node_modules', 'original', 'package.json'), { name: 'changed' })
          }
          await writeJson(path.join(projectRoot, 'node_modules', 'temporary', 'package.json'), { name: 'temporary' })
          await writeJson(path.join(projectRoot, 'package.json'), { name: 'changed-project' })
          await fsp.writeFile(path.join(projectRoot, 'cnpm-lock.yaml'), 'changed-lock')
          await fsp.writeFile(path.join(projectRoot, 'src', 'components.d.ts'), 'temporary-declaration')
          await assert.rejects(withProjectMutationGuard(projectRoot, async () => {}, { restoreNodeModules: true }), /该项目正在执行任务/)
          // 模拟失败及取消的退出路径，均须由 finally 完成撤回。
          if (outcome !== 'success') {
            const error = new Error(outcome)
            if (outcome === 'cancelled') error.code = 'build-cancelled'
            throw error
          }
          return 'completed'
        }, { restoreNodeModules: true })
        if (outcome === 'success') assert.equal(await task, 'completed')
        else await assert.rejects(task, new RegExp(outcome))
        assert.equal(JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8')).name, 'original-project')
        assert.equal(await fsp.readFile(path.join(projectRoot, 'cnpm-lock.yaml'), 'utf8'), 'original-lock')
        assert.equal(await fsp.stat(path.join(projectRoot, 'src', 'components.d.ts')).catch(() => null), null)
        if (hadOriginal) {
          assert.equal(JSON.parse(await fsp.readFile(path.join(projectRoot, 'node_modules', 'original', 'package.json'), 'utf8')).name, 'original', '原始依赖内容必须恢复')
          assert.deepEqual(await fsp.readdir(path.join(projectRoot, 'node_modules')), ['original'])
        } else {
          assert.equal(await fsp.stat(path.join(projectRoot, 'node_modules')).catch(() => null), null, '原本没有依赖时必须删除本次安装的目录')
        }
      } finally {
        await fsp.rm(projectRoot, { recursive: true, force: true })
      }
    }
  }
}

// 模拟进程退出未执行 finally，验证下一次任务能按持久记录恢复配置和依赖。
const testInterruptedDependencyRestore = async () => {
  const projectRoot = await fsp.mkdtemp(path.join(__dirname, '.tmp-dependency-interrupted-'))
  try {
    await writeJson(path.join(projectRoot, 'package.json'), { name: 'before-interruption' })
    await writeJson(path.join(projectRoot, 'node_modules', 'original', 'package.json'), { name: 'original' })
    const childCode = `
      const fsp = require('node:fs').promises
      const path = require('node:path')
      const { withProjectMutationGuard } = require(${JSON.stringify(require.resolve('./project-mutation-guard'))})
      const projectRoot = ${JSON.stringify(projectRoot)}
      withProjectMutationGuard(projectRoot, async () => {
        await fsp.writeFile(path.join(projectRoot, 'package.json'), '{"name":"interrupted"}')
        await fsp.writeFile(path.join(projectRoot, 'node_modules', 'original', 'package.json'), '{"name":"changed"}')
        process.exit(0)
      }, { restoreNodeModules: true }).catch(() => process.exit(1))
    `
    await promisify(execFile)(process.execPath, ['-e', childCode], { windowsHide: true, timeout: 15000 })
    assert.equal(JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8')).name, 'interrupted')
    await withProjectMutationGuard(projectRoot, async () => {
      assert.equal(JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8')).name, 'before-interruption')
      assert.equal(JSON.parse(await fsp.readFile(path.join(projectRoot, 'node_modules', 'original', 'package.json'), 'utf8')).name, 'original')
    }, { restoreNodeModules: true })
  } finally {
    await fsp.rm(projectRoot, { recursive: true, force: true })
  }
}

// 完整依赖直接在原目录构建；确实需要修复时才建立副本，并在结束后撤回修改。
const testLazyDependencyProtection = async () => {
  const projectRoot = await fsp.mkdtemp(path.join(__dirname, '.tmp-dependency-lazy-'))
  try {
    await writeJson(path.join(projectRoot, 'package.json'), { name: 'lazy-project' })
    const modulesPath = path.join(projectRoot, 'node_modules')
    const originalFile = path.join(modulesPath, 'original', 'package.json')
    await writeJson(originalFile, { name: 'original' })
    await writeJson(path.join(modulesPath, '.cache', 'babel-loader', 'cached.json'), { cached: true })
    const originalStat = await fsp.stat(modulesPath)
    await withProjectMutationGuard(projectRoot, async () => {
      assert.equal((await fsp.stat(modulesPath)).ino, originalStat.ino, '健康依赖不能被搬移或复制')
      await writeJson(path.join(projectRoot, 'package.json'), { name: 'build-version' })
    }, { restoreNodeModules: true, lazyNodeModules: true })
    assert.equal((await fsp.stat(modulesPath)).ino, originalStat.ino)
    assert.equal(JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8')).name, 'lazy-project')

    await withProjectMutationGuard(projectRoot, async () => {
      await prepareProjectDependencies(projectRoot)
      assert.notEqual((await fsp.stat(modulesPath)).ino, originalStat.ino)
      assert.equal(await fsp.stat(path.join(modulesPath, '.cache')).catch(() => null), null, '修复副本不复制可重建的构建缓存')
      await writeJson(originalFile, { name: 'repaired-for-build' })
    }, { restoreNodeModules: true, lazyNodeModules: true })
    assert.equal(JSON.parse(await fsp.readFile(originalFile, 'utf8')).name, 'original')
    assert.equal(JSON.parse(await fsp.readFile(path.join(modulesPath, '.cache', 'babel-loader', 'cached.json'), 'utf8')).cached, true)
  } finally {
    await fsp.rm(projectRoot, { recursive: true, force: true })
  }
}

// 首次保留依赖时遇到 Windows 短暂占用须重试，持续失败和其他错误仍完整保留原件。
const testInitialDependencyRename = async (code, persistent = false, cancel = false) => {
  if (process.platform !== 'win32') return
  const projectRoot = await fsp.mkdtemp(path.join(__dirname, '.tmp-dependency-initial-'))
  const modulesPath = path.join(projectRoot, 'node_modules')
  const originalRename = fsp.rename
  const controller = new AbortController()
  const denied = Object.assign(new Error(`模拟首次依赖移动失败：${code}`), { code })
  let attempts = 0
  let callbackRan = false
  let backupPath = ''
  try {
    await writeJson(path.join(projectRoot, 'package.json'), { name: 'initial-rename-project' })
    const originalFile = path.join(modulesPath, 'original', 'package.json')
    await writeJson(originalFile, { name: 'original' })
    // 仅拦截本测试项目的首次备份移动，恢复过程仍操作真实文本文件。
    fsp.rename = async (source, target) => {
      if (source === modulesPath && path.basename(target).startsWith('.electron-node-modules-')) {
        backupPath = target
        attempts += 1
        if (cancel && attempts === 1) controller.abort()
        if (persistent || attempts === 1) throw denied
      }
      return originalRename(source, target)
    }
    const task = withProjectMutationGuard(projectRoot, async () => {
      callbackRan = true
      await writeJson(originalFile, { name: 'temporary-change' })
    }, { restoreNodeModules: true, signal: controller.signal })
    if (cancel) {
      await assert.rejects(task, error => error.code === 'build-cancelled')
      assert.equal(callbackRan, false, '重试期间取消后不能执行业务修改')
    } else if (persistent) {
      await assert.rejects(task, error => error === denied)
      assert.equal(callbackRan, false, '首次移动持续失败时不能执行业务修改')
      assert.equal(attempts, ['EPERM', 'EBUSY'].includes(code) ? 6 : 1, '只对已确认的 Windows 瞬时占用错误有界重试')
    } else {
      await task
      assert.equal(callbackRan, true)
      assert.ok(attempts >= 2 && attempts <= 6)
    }
    assert.equal(JSON.parse(await fsp.readFile(originalFile, 'utf8')).name, 'original', '成功或失败后均须保留原依赖字节')
    assert.equal(await fsp.stat(backupPath).catch(() => null), null, '完成恢复后不能遗留依赖备份目录')
  } finally {
    fsp.rename = originalRename
    await fsp.rm(projectRoot, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
}

// 模拟 Windows 拒绝整目录改名；构建和副本准备失败时均须保留恢复记录，允许下次继续。
const testDeniedDirectoryRestore = async (failPreparation = false) => {
  const projectRoot = await fsp.mkdtemp(path.join(__dirname, '.tmp-dependency-denied-'))
  const modulesPath = path.join(projectRoot, 'node_modules')
  const originalRename = fsp.rename
  const originalCopy = fsp.cp
  let denySecondEntry = true
  try {
    await writeJson(path.join(projectRoot, 'package.json'), { name: 'restore-project' })
    await writeJson(path.join(modulesPath, 'first', 'package.json'), { name: 'first-original' })
    await writeJson(path.join(modulesPath, 'second', 'package.json'), { name: 'second-original' })
    // 只注入系统移动失败，保留真实的复制、恢复记录及目录内容。
    fsp.rename = async (source, target) => {
      if (String(source).includes('.electron-node-modules-') &&
        (target === modulesPath || (denySecondEntry && String(source).includes(`${path.sep}second`)))) {
        throw Object.assign(new Error('simulated directory move denied'), { code: 'EPERM' })
      }
      return originalRename(source, target)
    }
    // 准备副本时也可能发生 I/O 错误，此时不能用尚未修改依赖的旧记录覆盖实际备份。
    if (failPreparation) fsp.cp = async () => { throw Object.assign(new Error('simulated copy failure'), { code: 'EIO' }) }
    await assert.rejects(withProjectMutationGuard(projectRoot, async () => {
      await writeJson(path.join(modulesPath, 'first', 'package.json'), { name: 'temporary-change' })
    }, { restoreNodeModules: true }), /撤回失败/)
    assert.equal(JSON.parse(await fsp.readFile(path.join(modulesPath, 'first', 'package.json'), 'utf8')).name, 'first-original', '部分恢复的原依赖不能在再次恢复时被删除')
    denySecondEntry = false
    fsp.cp = originalCopy
    await withProjectMutationGuard(projectRoot, async () => {
      assert.equal(JSON.parse(await fsp.readFile(path.join(modulesPath, 'first', 'package.json'), 'utf8')).name, 'first-original')
      assert.equal(JSON.parse(await fsp.readFile(path.join(modulesPath, 'second', 'package.json'), 'utf8')).name, 'second-original')
    }, { restoreNodeModules: true, lazyNodeModules: true })
  } finally {
    fsp.rename = originalRename
    fsp.cp = originalCopy
    await fsp.rm(projectRoot, { recursive: true, force: true })
  }
}

// 验证依赖检查、包管理器选择及完整任务的撤回行为。
const main = async () => {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'node-modules-inspect-'))
  try {
    await writeJson(path.join(root, 'package.json'), {
      name: 'qz-demo',
      version: '0.1.0',
      dependencies: { vue: '2.6.14' },
      devDependencies: { '@vue/cli-service': '5.0.8' }
    })
    await writeJson(path.join(root, 'node_modules', 'vue', 'package.json'), { name: 'vue', version: '2.6.14' })
    await writeJson(path.join(root, 'node_modules', '@vue', 'cli-service', 'package.json'), {
      name: '@vue/cli-service',
      version: '5.0.8'
    })
    await writeJson(path.join(root, 'node_modules', '@vue', 'cli-shared-utils', 'package.json'), {
      name: '@vue/cli-shared-utils',
      version: '5.0.8'
    })

    const missingBin = await inspectNodeModules(root)
    assert.equal(missingBin.status, 'broken')
    assert.equal(missingBin.missing, 'node_modules/.bin')

    const binDir = path.join(root, 'node_modules', '.bin')
    await fsp.mkdir(binDir, { recursive: true })
    const missingShim = await inspectNodeModules(root)
    assert.equal(missingShim.status, 'broken')
    assert.equal(missingShim.missing, 'node_modules/.bin/vue-cli-service')

    const shimName = process.platform === 'win32' ? 'vue-cli-service.cmd' : 'vue-cli-service'
    await fsp.writeFile(path.join(binDir, shimName), '')
    const ready = await inspectNodeModules(root)
    assert.equal(ready.status, 'ready')

    const rebuild = createRebuildCommand('npm')
    assert.equal(rebuild.args[0], 'rebuild')
    assert.ok(rebuild.args.includes('--ignore-scripts'))
    const install = createInstallCommand('npm')
    assert.ok(install.args.includes('--legacy-peer-deps'))
    assert.ok(install.args.includes('--ignore-scripts'))

    await fsp.writeFile(path.join(root, 'package-lock.json'), '{}')
    assert.equal(await resolvePackageManager(root, 'yarn'), 'npm')
    await testInitialDependencyRename('EPERM')
    await testInitialDependencyRename('EBUSY')
    await testInitialDependencyRename('EPERM', true)
    await testInitialDependencyRename('EBUSY', true)
    await testInitialDependencyRename('EACCES', true)
    await testInitialDependencyRename('EIO', true)
    await testInitialDependencyRename('EPERM', false, true)
    await testNodeModulesRestore()
    await testInterruptedDependencyRestore()
    await testLazyDependencyProtection()
    await testDeniedDirectoryRestore()
    await testDeniedDirectoryRestore(true)

    // 已在准备阶段取消的构建不能执行后续操作，也不能移动或删除原始依赖。
    const controller = new AbortController()
    controller.abort()
    let cancelledCallbackRan = false
    await assert.rejects(withProjectMutationGuard(root, async () => {
      cancelledCallbackRan = true
    }, { restoreNodeModules: true, signal: controller.signal }), (error) => error.code === 'build-cancelled')
    assert.equal(cancelledCallbackRan, false)
    assert.ok(await fsp.stat(path.join(binDir, shimName)))

    // Windows 依赖目录联接必须可复制，不能因创建普通符号链接需要权限而中断。
    const sharedDependency = path.join(root, 'shared-dependency')
    const linkedDependency = path.join(root, 'node_modules', 'linked-dependency')
    await writeJson(path.join(sharedDependency, 'package.json'), { name: 'linked-dependency' })
    await fsp.symlink(sharedDependency, linkedDependency, process.platform === 'win32' ? 'junction' : 'dir')
    await withProjectMutationGuard(root, async () => {
      assert.equal(JSON.parse(await fsp.readFile(path.join(linkedDependency, 'package.json'), 'utf8')).name, 'linked-dependency')
    }, { restoreNodeModules: true })
    assert.equal((await fsp.lstat(linkedDependency)).isSymbolicLink(), true)

    // pnpm 等依赖联接可能指向当前 node_modules 内稍后才复制的目录。
    const localDependency = path.join(root, 'node_modules', 'zzz-local-dependency')
    const localDependencyLink = path.join(root, 'node_modules', 'aaa-local-link')
    await writeJson(path.join(localDependency, 'package.json'), { name: 'local-dependency' })
    await fsp.symlink(localDependency, localDependencyLink, process.platform === 'win32' ? 'junction' : 'dir')
    await withProjectMutationGuard(root, async () => {
      assert.equal(JSON.parse(await fsp.readFile(path.join(localDependencyLink, 'package.json'), 'utf8')).name, 'local-dependency')
    }, { restoreNodeModules: true })
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
  console.log('project-dependency-repair.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
