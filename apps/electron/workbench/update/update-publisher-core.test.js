const assert = require('assert')
const {
  assertPublishVersion,
  compareVersions,
  incrementMinorVersion,
  planPublishVersion,
} = require('./update-publisher-core')



assert.strictEqual(assertPublishVersion('1.0.1.0'), '1.0.1')
assert.strictEqual(assertPublishVersion('1.0.0'), '1.0.0')
assert.throws(() => assertPublishVersion('1.0.0.1'), /只允许三段/)
assert.throws(() => assertPublishVersion('1.2.3.4.5'), /electron-builder/)
assert.throws(() => assertPublishVersion('abc'), /electron-builder/)
assert.strictEqual(incrementMinorVersion('1.0.12'), '1.1.0')
assert.strictEqual(planPublishVersion('1.0.12', 'patch'), '1.0.13')
assert.strictEqual(planPublishVersion('1.0.12', 'minor'), '1.1.0')
assert.strictEqual(planPublishVersion('1.0.12', 'specified', '2.0.0'), '2.0.0')

console.log('update-publisher-core.test.js passed')
