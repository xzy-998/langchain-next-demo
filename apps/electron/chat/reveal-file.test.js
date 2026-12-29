const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { revealWorkspaceFile } = require('./reveal-file')

async function main () {
  const dataDirectory = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'chat-reveal-file-'))
  try {
    const workspace = path.join(dataDirectory, 'workspace')
    await fs.promises.mkdir(workspace, { recursive: true })
    const inside = path.join(workspace, 'inside.txt')
    await fs.promises.writeFile(inside, 'ok', 'utf8')
    const revealed = []
    const showItemInFolder = (target) => revealed.push(target)

    // 未设置工作区根目录时拒绝显示。
    assert.equal(revealWorkspaceFile({ rawPath: inside, dataDirectory, showItemInFolder }), '尚未设置工作区目录')
    await fs.promises.writeFile(path.join(dataDirectory, 'workspace-root.json'), JSON.stringify({ root: workspace }), 'utf8')

    // 空路径、越界路径、不存在的文件均返回明确提示，不调用文件管理器。
    assert.equal(revealWorkspaceFile({ rawPath: '', dataDirectory, showItemInFolder }), '缺少路径')
    assert.equal(revealWorkspaceFile({ rawPath: path.join(dataDirectory, 'outside.txt'), dataDirectory, showItemInFolder }), '路径不在工作区内')
    assert.equal(revealWorkspaceFile({ rawPath: '../outside.txt', dataDirectory, showItemInFolder }), '路径不在工作区内')
    assert.equal(revealWorkspaceFile({ rawPath: 'missing.txt', dataDirectory, showItemInFolder }), '文件不存在或已被删除')
    assert.deepEqual(revealed, [])

    // 工作区内相对路径与绝对路径都会解析为规范路径后交给文件管理器。
    assert.equal(revealWorkspaceFile({ rawPath: 'inside.txt', dataDirectory, showItemInFolder }), '')
    assert.equal(revealWorkspaceFile({ rawPath: inside, dataDirectory, showItemInFolder }), '')
    assert.deepEqual(revealed, [inside, inside])

    // 损坏的工作区根目录文件按未设置处理。
    await fs.promises.writeFile(path.join(dataDirectory, 'workspace-root.json'), '{', 'utf8')
    assert.equal(revealWorkspaceFile({ rawPath: inside, dataDirectory, showItemInFolder }), '尚未设置工作区目录')
  } finally {
    await fs.promises.rm(dataDirectory, { recursive: true, force: true })
  }
  console.log('ok 开发态工作区文件显示路径校验与错误提示')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
