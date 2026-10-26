const assert = require('assert')
const { formatNsisProductVersion, normalizeBusinessVersion } = require('./updater-runtime')

assert.strictEqual(normalizeBusinessVersion('1.0.1'), '1.0.1')
assert.strictEqual(normalizeBusinessVersion('1.0.1.0'), '1.0.1')
assert.strictEqual(normalizeBusinessVersion('v1.0.1'), '1.0.1')
assert.strictEqual(formatNsisProductVersion('1.0.1'), '1.0.1.0')
assert.strictEqual(formatNsisProductVersion('1.0.1.0'), '1.0.1.0')
assert.throws(() => normalizeBusinessVersion('1.0.0.1'), /只允许三段/)
assert.throws(() => normalizeBusinessVersion('abc'), /electron-builder/)

console.log('updater-runtime.test.js passed')
