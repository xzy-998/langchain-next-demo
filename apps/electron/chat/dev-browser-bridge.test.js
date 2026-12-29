const assert = require('node:assert/strict')
const { startDevBrowserBridge } = require('./dev-browser-bridge')

async function post (url, body, headers = {}) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body)
  })
}

async function main () {
  const calls = []
  const bridge = await startDevBrowserBridge({
    port: 0,
    token: 'test-token',
    handleCommand: async (message) => {
      calls.push(message)
      if (message.action === 'boom') throw new Error('操作失败')
      return { ok: true, title: '示例页', action: message.action, url: message.payload?.url || '' }
    }
  })
  try {
    // 合法请求携带令牌后转发到浏览器驱动并回传结果。
    const okResponse = await post(bridge.url, { action: 'navigate', payload: { url: 'http://example.com/' } }, { 'x-chat-dev-bridge-token': 'test-token' })
    assert.equal(okResponse.status, 200)
    assert.deepEqual(await okResponse.json(), { ok: true, result: { ok: true, title: '示例页', action: 'navigate', url: 'http://example.com/' } })
    assert.deepEqual(calls[0], { action: 'navigate', payload: { url: 'http://example.com/' } })

    // 缺少或错误令牌、携带 Origin 的页面请求都会被拒绝，且不会触达驱动。
    for (const headers of [{}, { 'x-chat-dev-bridge-token': 'wrong' }, { 'x-chat-dev-bridge-token': 'test-token', Origin: 'http://127.0.0.1:33000' }]) {
      const response = await post(bridge.url, { action: 'snapshot', payload: {} }, headers)
      assert.equal(response.status, 403)
      assert.equal((await response.json()).ok, false)
    }
    assert.equal(calls.length, 1)

    // 非 JSON 请求、缺少动作与错误路径分别返回明确状态码。
    const notJson = await fetch(bridge.url, { method: 'POST', headers: { 'x-chat-dev-bridge-token': 'test-token', 'Content-Type': 'text/plain' }, body: 'x' })
    assert.equal(notJson.status, 415)
    const noAction = await post(bridge.url, { payload: {} }, { 'x-chat-dev-bridge-token': 'test-token' })
    assert.equal(noAction.status, 400)
    const wrongPath = await fetch(bridge.url.replace('/browser', '/other'), { method: 'POST', headers: { 'x-chat-dev-bridge-token': 'test-token', 'Content-Type': 'application/json' }, body: '{}' })
    assert.equal(wrongPath.status, 404)

    // 驱动抛错时返回失败状态与错误信息，不返回堆栈。
    const failed = await post(bridge.url, { action: 'boom', payload: {} }, { 'x-chat-dev-bridge-token': 'test-token' })
    assert.equal(failed.status, 500)
    assert.deepEqual(await failed.json(), { ok: false, error: '操作失败' })
  } finally {
    await bridge.close()
  }
  console.log('ok 开发态内置浏览器桥接鉴权、转发与错误处理')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
