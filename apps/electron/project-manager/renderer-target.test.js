const test = require('node:test')
const assert = require('node:assert/strict')
const { resolveRendererUrl } = require('./renderer-target')

test('手动输入地址时原样连接且不启动项目管理前端', async () => {
  let startCount = 0
  const rendererUrl = await resolveRendererUrl({
    manualAddress: 'http://localhost:33000/projects?view=git#/details',
    startFrontend: async () => {
      startCount += 1
      return 'http://127.0.0.1:33001'
    },
  })

  assert.equal(rendererUrl, 'http://localhost:33000/projects?view=git#/details')
  assert.equal(startCount, 0)
})

test('未输入地址时启动项目前端并使用它报告的地址', async () => {
  let startCount = 0
  const rendererUrl = await resolveRendererUrl({
    manualAddress: '',
    startFrontend: async () => {
      startCount += 1
      return 'http://127.0.0.1:33001/#/home'
    },
  })

  assert.equal(rendererUrl, 'http://127.0.0.1:33001/#/home')
  assert.equal(startCount, 1)
})

test('手动地址不是 HTTP(S) 时直接报错且不启动前端', async () => {
  let startCount = 0
  await assert.rejects(resolveRendererUrl({
    manualAddress: 'file:///index.html',
    startFrontend: async () => {
      startCount += 1
      return 'http://127.0.0.1:33001'
    },
  }), /完整的前端 HTTP\(S\) 地址/)

  assert.equal(startCount, 0)
})
