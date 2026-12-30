const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { createChatCacheStore, resolveChatCacheDirectory } = require('../injected-runtime/vue-userList/electron/chat-cache')
const { encryptTree } = require('../injected-runtime/vue-userList/electron/secret-box')

// 使用真实文件验证目录约定、完整附件、重启恢复和原子写入失败后的旧数据保留。
async function main () {
  assert.equal(resolveChatCacheDirectory({ packaged: true, executablePath: 'C:/Apps/Chat/chat.exe', projectRoot: 'D:/repo' }), path.resolve('C:/Apps/Chat/chat-data'))
  assert.equal(resolveChatCacheDirectory({ packaged: false, executablePath: 'C:/Apps/Chat/chat.exe', projectRoot: 'D:/repo' }), path.resolve('D:/repo/.chat-data'))
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'chat-cache-test-'))
  try {
    const store = createChatCacheStore(root)
    assert.equal(await store.read(), null)
    const image = `data:image/png;base64,${'a'.repeat(6 * 1024 * 1024)}`
    const thread = { id: 'one', items: [{ text: '第一条消息', images: [{ dataUrl: image }] }] }
    await store.write({ threads: [thread], deletedThreadIds: [], values: { activeId: 'one', drafts: { one: { text: '草稿', attachments: [{ dataUrl: image }] } } } })
    assert.deepEqual(await createChatCacheStore(root).read(), { threads: [thread], values: { activeId: 'one', drafts: { one: { text: '草稿', attachments: [{ dataUrl: image }] } } } })
    await Promise.all([
      store.write({ threads: [{ id: 'two', items: [] }], deletedThreadIds: [], values: { activeId: 'two' } }),
      store.write({ threads: [], deletedThreadIds: ['one'], values: { activeId: 'two' } })
    ])
    assert.deepEqual((await store.read()).threads, [{ id: 'two', items: [] }])
    // 普通聊天及多个协作连接的凭据写入真实文件，新实例须恢复各自最新配置。
    const credentials = {
      'chat-prefs-v2': { baseUrl: 'https://chat.example.test', model: 'chat-model', apiKey: 'saved-chat-key' },
      'chat-workflows-v1': { models: [{ id: 'first', model: 'model-a' }, { id: 'second', model: 'model-b' }], apiKeys: { first: 'first-model-key', second: 'second-model-key' } }
    }
    await store.write({ threads: [], deletedThreadIds: [], values: credentials })
    const reopened = await createChatCacheStore(root).read()
    assert.deepEqual(reopened.values['chat-prefs-v2'], credentials['chat-prefs-v2'])
    assert.deepEqual(reopened.values['chat-workflows-v1'], credentials['chat-workflows-v1'])
    await store.write({ threads: [], deletedThreadIds: [], values: {
      'chat-prefs-v2': { ...credentials['chat-prefs-v2'], apiKey: '' },
      'chat-workflows-v1': { models: [{ id: 'second', model: 'model-b' }], apiKeys: { second: 'updated-model-key' } }
    } })
    const changedCredentials = await createChatCacheStore(root).read()
    assert.equal(changedCredentials.values['chat-prefs-v2'].apiKey, '')
    assert.deepEqual(changedCredentials.values['chat-workflows-v1'].apiKeys, { second: 'updated-model-key' })
    // 重启后先读取再只保存其他偏好时，未修改的供应商凭据不能被重复加密或损坏。
    const sessionDir = path.join(root, 'session-fix')
    await createChatCacheStore(sessionDir).write({ threads: [], deletedThreadIds: [], values: credentials })
    const activeStore = createChatCacheStore(sessionDir)
    await activeStore.read()
    await activeStore.write({ threads: [], deletedThreadIds: [], values: { 'chat-prefs-v2': { ...credentials['chat-prefs-v2'], model: 'chat-model-2' } } })
    const afterActiveWrite = await createChatCacheStore(sessionDir).read()
    assert.deepEqual(afterActiveWrite.values['chat-workflows-v1'], credentials['chat-workflows-v1'])
    assert.equal(afterActiveWrite.values['chat-prefs-v2'].model, 'chat-model-2')
    // 历史重复加密的字段逐层解密恢复；解密前后发现超长密钥时清空损坏值并立即原子缩小缓存文件。
    const nestedDir = path.join(root, 'nested-fix')
    await fs.mkdir(path.join(nestedDir, 'threads'), { recursive: true })
    const nestedValues = encryptTree(encryptTree({
      'chat-workflows-v1': { providers: [{ id: 'p', apiKey: 'nested-key' }] },
      'chat-prefs-v2': { apiKey: 'chat-key', model: 'm' }
    }, nestedDir), nestedDir)
    await fs.writeFile(path.join(nestedDir, 'state.json'), JSON.stringify({ version: 1, threadIds: [], values: nestedValues }), 'utf8')
    const nestedRead = await createChatCacheStore(nestedDir).read()
    assert.equal(nestedRead.values['chat-workflows-v1'].providers[0].apiKey, 'nested-key')
    assert.equal(nestedRead.values['chat-prefs-v2'].apiKey, 'chat-key')
    const hugeDir = path.join(root, 'huge-fix')
    await fs.mkdir(path.join(hugeDir, 'threads'), { recursive: true })
    await fs.writeFile(path.join(hugeDir, 'state.json'), JSON.stringify({
      version: 1,
      threadIds: [],
      values: {
        'chat-workflows-v1': { providers: [{ id: 'p1', name: '保留供应商', apiKey: 'enc:v1:' + 'A'.repeat(20000) }, { id: 'p2', name: '正常', apiKey: 'keep-key' }], roles: [{ id: 'r1' }] },
        'chat-prefs-v2': { apiKey: 'plain-chat-key', model: 'm' }
      }
    }), 'utf8')
    const hugeStore = createChatCacheStore(hugeDir)
    const repaired = await hugeStore.read()
    assert.deepEqual(repaired.values['chat-workflows-v1'], { providers: [{ id: 'p1', name: '保留供应商', apiKey: '' }, { id: 'p2', name: '正常', apiKey: 'keep-key' }], roles: [{ id: 'r1' }] })
    assert.equal(repaired.values['chat-prefs-v2'].apiKey, 'plain-chat-key')
    const repairedRaw = JSON.parse(await fs.readFile(path.join(hugeDir, 'state.json'), 'utf8'))
    assert.equal(repairedRaw.values['chat-workflows-v1'].providers[0].apiKey, '')
    assert.equal(repairedRaw.values['chat-workflows-v1'].providers[1].apiKey.startsWith('enc:v1:'), true)
    assert.equal(repairedRaw.values['chat-prefs-v2'].apiKey.startsWith('enc:v1:'), true)
    await hugeStore.write({ threads: [], deletedThreadIds: [], values: { 'chat-prefs-v2': { apiKey: 'plain-chat-key', model: 'm2' } } })
    const rereadHuge = await createChatCacheStore(hugeDir).read()
    assert.equal(rereadHuge.values['chat-workflows-v1'].providers[1].apiKey, 'keep-key')
    assert.equal(rereadHuge.values['chat-prefs-v2'].apiKey, 'plain-chat-key')
    // 桌面文件缓存完整保存审阅快照、重命名原路径及状态，新实例读取不能丢失嵌套字段。
    const reviewNote = { id: 'review-one', path: 'src/new.ts', originalPath: 'src/old.ts', baseBranch: 'main', baseRevision: 'b'.repeat(40), headRevision: 'a'.repeat(40), mergeBase: 'c'.repeat(40), line: 7, side: 'old', excerpt: '旧逻辑', text: '请保留原校验', status: 'open', createdAt: 1 }
    const reviewThread = { id: 'two', items: [], workflow: { status: 'completed', reviewNotes: [reviewNote] } }
    await store.write({ threads: [reviewThread], deletedThreadIds: [], values: {} })
    assert.deepEqual((await createChatCacheStore(root).read()).threads.find((thread) => thread.id === 'two').workflow.reviewNotes, [reviewNote])
    await store.write({ threads: [{ ...reviewThread, workflow: { ...reviewThread.workflow, reviewNotes: [{ ...reviewNote, status: 'resolved' }] } }], deletedThreadIds: [], values: {} })
    assert.equal((await createChatCacheStore(root).read()).threads.find((thread) => thread.id === 'two').workflow.reviewNotes[0].status, 'resolved')
    const savedThread = path.join(root, 'threads', 'two.json')
    const before = await fs.stat(savedThread)
    await store.write({ threads: [{ id: 'three', items: [] }], deletedThreadIds: [], values: {} })
    assert.equal((await fs.stat(savedThread)).mtimeMs, before.mtimeMs, '未修改的会话文件不能重写')
    await fs.mkdir(path.join(root, 'threads', 'blocked.json'))
    await assert.rejects(store.write({ threads: [{ id: 'blocked', items: [] }], deletedThreadIds: [], values: { activeId: 'blocked' } }))
    assert.equal((await store.read()).values.activeId, 'two', '原子替换失败必须保留上次成功的索引和偏好')
    assert.equal((await fs.readdir(path.join(root, 'threads'))).some((file) => file.endsWith('.tmp')), false)
    await assert.rejects(store.write({ threads: [{ id: '../outside' }], deletedThreadIds: [], values: {} }), /会话标识/)
    await fs.writeFile(path.join(root, 'state.json'), '{broken')
    await assert.rejects(store.read(), /JSON|position|property/i)

    // 双模式：目录选择记录存在时优先使用用户指定的目录。
    const settingsFile = path.join(root, 'data-root.json')
    const custom = path.join(root, 'custom-data')
    await fs.writeFile(settingsFile, JSON.stringify({ directory: custom }), 'utf8')
    assert.equal(resolveChatCacheDirectory({ packaged: true, executablePath: 'C:/Apps/Chat/chat.exe', projectRoot: 'D:/repo', userDataPath: path.join(root, 'roaming'), settingsFile }), path.resolve(custom))
    assert.equal(resolveChatCacheDirectory({ packaged: false, executablePath: 'C:/Apps/Chat/chat.exe', projectRoot: 'D:/repo', settingsFile }), path.resolve(custom))
    await fs.rm(settingsFile)

    // 更换数据目录：索引和会话文件整体搬入新目录，旧目录不再保留缓存内容。
    await fs.rm(path.join(root, 'state.json'), { force: true })
    const moving = createChatCacheStore(root)
    await moving.write({ threads: [{ id: 'carry', items: [{ text: '搬迁数据' }] }], deletedThreadIds: [], values: { activeId: 'carry' } })
    const target = path.join(root, 'moved')
    await moving.relocate(target)
    assert.deepEqual((await moving.read()).threads.find((thread) => thread.id === 'carry').items[0].text, '搬迁数据')
    assert.deepEqual(await createChatCacheStore(target).read(), await moving.read())
    assert.equal(await createChatCacheStore(root).read(), null, '旧目录搬迁后不应残留会话')
    console.log('chat-cache.test.js passed（完整 6MB 附件、模型凭据重启恢复及清空、并发写入、删除与损坏检测、双模式与目录搬迁）')
  } finally {
    await fs.rm(root, { recursive: true, force: true })
  }
}

// 测试失败时保留非零退出码，供本地验证与现有测试命令识别。
main().catch((error) => { console.error(error); process.exitCode = 1 })
