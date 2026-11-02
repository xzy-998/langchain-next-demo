const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { test } = require('node:test')
const { withProjectWorkspace } = require('./project-workspace')

// 创建纯文本源码和依赖，核对并行复制及异常清理，不生成安装程序。
async function withCopyFixture (callback) {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'workspace-parallel-test-'))
  const root = path.join(directory, 'project')
  try {
    await fsp.mkdir(path.join(root, 'node_modules', 'sample'), { recursive: true })
    await fsp.mkdir(path.join(root, '.git'))
    await fsp.mkdir(path.join(root, '.cache'))
    await fsp.writeFile(path.join(root, 'package.json'), '{"name":"parallel-copy-test"}')
    await fsp.writeFile(path.join(root, '.git', 'HEAD'), '原始 Git 状态')
    await fsp.writeFile(path.join(root, '.cache', 'ignored.txt'), '不复制缓存')
    for (let index = 0; index < 24; index += 1) {
      await fsp.writeFile(path.join(root, 'node_modules', 'sample', `file-${index}.txt`), `原始依赖 ${index}`)
    }
    await fsp.chmod(path.join(root, 'node_modules', 'sample', 'file-0.txt'), 0o640)
    await fsp.chmod(path.join(root, 'node_modules', 'sample'), 0o750)
    return await callback(root)
  } finally {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
}

test('同一项目的文件复制并行执行且最多八个，保留权限并独立于原始依赖', async () => {
  await withCopyFixture(async (root) => {
    const copy = fsp.cp
    let active = 0
    let maximum = 0
    try {
      // 延迟真实文件复制，让测试能够观察实际在途数量；目录仍使用真实文件系统。
      fsp.cp = async (source, target, options) => {
        active += 1
        maximum = Math.max(maximum, active)
        try {
          await new Promise(resolve => setTimeout(resolve, 25))
          return await copy(source, target, options)
        } finally {
          active -= 1
        }
      }
      await withProjectWorkspace(root, async (copyRoot) => {
        assert.ok(maximum > 1, '文件复制必须真正并行，不能继续串行复制整棵树')
        assert.ok(maximum <= 8, '文件复制不能超过固定八个在途任务')
        const relative = path.join('node_modules', 'sample', 'file-0.txt')
        assert.equal((await fsp.stat(path.join(copyRoot, relative))).mode & 0o777, (await fsp.stat(path.join(root, relative))).mode & 0o777)
        assert.equal((await fsp.stat(path.dirname(path.join(copyRoot, relative)))).mode & 0o777, (await fsp.stat(path.dirname(path.join(root, relative)))).mode & 0o777)
        await fsp.writeFile(path.join(copyRoot, relative), '修改副本依赖')
        assert.equal(await fsp.readFile(path.join(root, relative), 'utf8'), '原始依赖 0')
        assert.equal(await fsp.stat(path.join(copyRoot, '.git')).catch(() => null), null)
        assert.equal(await fsp.stat(path.join(copyRoot, '.cache')).catch(() => null), null)
      })
      assert.equal(active, 0)
    } finally {
      fsp.cp = copy
    }
  })
})

// 在复制中的真实文本写入结束前触发失败或取消，清理必须等待全部任务结算。
async function verifyCopyDrain (mode) {
  await withCopyFixture(async (root) => {
    const copy = fsp.cp
    const remove = fsp.rm
    const controller = new AbortController()
    const jobs = []
    let active = 0
    let started = 0
    let cleaned = false
    let workspaceDirectory = ''
    let callbackRan = false
    let secondStarted
    const second = new Promise(resolve => { secondStarted = resolve })
    try {
      // 只在普通文件任务中模拟中断，不创建额外进程或修改源文件。
      fsp.cp = (source, target, options) => {
        const job = (async () => {
          if (!(await fsp.lstat(source)).isFile()) return copy(source, target, options)
          active += 1
          const index = ++started
          if (index === 2) secondStarted()
          let waitTimer
          try {
            if (index === 1) {
              await Promise.race([
                second,
                new Promise((_resolve, reject) => { waitTimer = setTimeout(() => reject(new Error('没有并行启动第二个文件复制任务')), 2000) })
              ])
              clearTimeout(waitTimer)
              if (mode === 'error') throw new Error('模拟文件复制失败')
              controller.abort()
            }
            await new Promise(resolve => setTimeout(resolve, 40))
            return await copy(source, target, options)
          } finally {
            clearTimeout(waitTimer)
            active -= 1
          }
        })()
        jobs.push(job)
        return job
      }
      // 清理开始时核对没有尚未结束的文件写入，避免清理后残留晚到的文件。
      fsp.rm = async (target, options) => {
        if (path.dirname(target) === path.resolve(os.tmpdir()) && path.basename(target).startsWith('electron-project-workspace-')) {
          workspaceDirectory = target
          assert.equal(active, 0, '必须先等待全部在途写入结束再清理副本')
          cleaned = true
        }
        return remove(target, options)
      }
      await assert.rejects(withProjectWorkspace(root, () => { callbackRan = true }, { signal: controller.signal }), error => mode === 'error' ? /模拟文件复制失败/.test(error.message) : error.code === 'build-cancelled')
      assert.ok(started > 1)
      assert.equal(active, 0)
      assert.equal(callbackRan, false)
      assert.equal(cleaned, true)
      assert.equal(await fsp.stat(workspaceDirectory).catch(() => null), null)
      assert.equal(await fsp.readFile(path.join(root, 'node_modules', 'sample', 'file-0.txt'), 'utf8'), '原始依赖 0')
    } finally {
      fsp.cp = copy
      fsp.rm = remove
      await Promise.allSettled(jobs)
      if (workspaceDirectory) {
        assert.equal(path.dirname(workspaceDirectory), path.resolve(os.tmpdir()))
        assert.ok(path.basename(workspaceDirectory).startsWith('electron-project-workspace-'))
        await remove(workspaceDirectory, { recursive: true, force: true })
      }
    }
  })
}

test('文件复制失败后等待其他在途任务结束再清理', async () => {
  await verifyCopyDrain('error')
})

test('准备副本时取消后等待其他在途任务结束再清理', async () => {
  await verifyCopyDrain('cancel')
})
