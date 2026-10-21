const assert = require('node:assert/strict')
const path = require('node:path')
const os = require('node:os')
const {
  compatibilityFlag,
  createWebpackBuildEnvironment,
  isThreadLoaderRequest
} = require('./webpack-build-compatibility')

assert.equal(isThreadLoaderRequest('thread-loader'), true)
const fixtureRoot = path.join(os.tmpdir(), 'webpack-project', 'node_modules', 'thread-loader', 'dist')
assert.equal(isThreadLoaderRequest(path.join(fixtureRoot, 'cjs.js').replaceAll('\\', '/')), true)
assert.equal(isThreadLoaderRequest(path.join(fixtureRoot, 'WorkerPool.js').replaceAll('/', '\\')), true)
assert.equal(isThreadLoaderRequest('css-loader'), false)

const env = createWebpackBuildEnvironment({
  PATH: '/usr/bin',
  ELECTRON_RUN_AS_NODE: '1',
  ELECTRON_NO_ASAR: '1',
  NODE_OPTIONS: '--max-old-space-size=4096'
})
assert.equal(env[compatibilityFlag], '1')
assert.equal(env.JOBS, '1')
assert.equal(env.ELECTRON_RUN_AS_NODE, undefined)
assert.equal(env.ELECTRON_NO_ASAR, undefined)
assert.match(env.NODE_OPTIONS, /webpack-build-compatibility\.js/)
assert.match(env.NODE_OPTIONS, /openssl-legacy-provider/)
assert.match(env.NODE_OPTIONS, /max-old-space-size=4096/)

console.log('webpack-build-compatibility.test.js passed')
