const test = require('node:test')
const assert = require('node:assert/strict')
const { resolveRendererUrl } = require('./renderer-target')

test('传入前端地址时直接使用该地址且不启动前端', async () => {
  assert.equal(typeof resolveRendererUrl, 'function')
  let startCount = 0
  const rendererUrl = await resolveRendererUrl({
    hasManualAddress: true,
    manualAddress: 'http://localhost:33000/#/anime',
    startFrontend: async () => {
      startCount += 1
      return 'http://127.0.0.1:33001/#/chat'
    },
  })

  assert.equal(rendererUrl, 'http://localhost:33000/#/anime')
  assert.equal(startCount, 0)
})

test('未传前端地址时启动前端并使用实际地址', async () => {
  assert.equal(typeof resolveRendererUrl, 'function')
  let startCount = 0
  const rendererUrl = await resolveRendererUrl({
    hasManualAddress: false,
    startFrontend: async () => {
      startCount += 1
      return 'http://127.0.0.1:33001/#/chat'
    },
  })

  assert.equal(rendererUrl, 'http://127.0.0.1:33001/#/chat')
  assert.equal(startCount, 1)
})

test('手动地址无效时不启动前端并报错', async () => {
  assert.equal(typeof resolveRendererUrl, 'function')
  let startCount = 0
  await assert.rejects(resolveRendererUrl({
    hasManualAddress: true,
    manualAddress: '',
    startFrontend: async () => {
      startCount += 1
      return 'http://127.0.0.1:33001/#/chat'
    },
  }), /请输入完整的前端 HTTP\(S\) 地址/)

  assert.equal(startCount, 0)
})
