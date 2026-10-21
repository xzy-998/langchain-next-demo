const assert = require('node:assert/strict')
const {
  compareAppVersions,
  resolvePackedFeed,
  shouldPresentUpdate
} = require('./update-config')

assert.equal(compareAppVersions('1.1.1', '1.1.1'), 0)
assert.equal(compareAppVersions('1.0.11', '1.1.1'), -1)
assert.equal(compareAppVersions('1.2.0', '1.1.1'), 1)
assert.equal(compareAppVersions('1.0.11', '0.1.0'), 1)
assert.equal(compareAppVersions('0.1.1', '0.1.0'), 1)
assert.equal(compareAppVersions('0.1.0', '0.1.1'), -1)
assert.equal(shouldPresentUpdate({ version: '1.1.1' }, '1.1.1'), false)
assert.equal(shouldPresentUpdate({ version: '1.0.11' }, '1.1.1'), false)
assert.equal(shouldPresentUpdate({ version: '1.2.0' }, '1.1.1'), true)
assert.equal(shouldPresentUpdate({ version: '1.0.11' }, '0.1.0'), true)
assert.equal(shouldPresentUpdate({ version: '0.1.1' }, '0.1.0'), true)
assert.equal(shouldPresentUpdate({ version: '0.1.0' }, '0.1.1'), false)
assert.equal(shouldPresentUpdate({ version: '' }, '1.1.1'), false)
assert.equal(shouldPresentUpdate({ version: '1.0.11' }, ''), false)
assert.equal(resolvePackedFeed({ url: '' }).kind, 'local')
assert.equal(resolvePackedFeed({ feedKind: 'local', url: 'local' }).kind, 'local')
assert.equal(resolvePackedFeed({ url: 'https://gitee.com/org/repo/releases' }).kind, 'remote')
assert.equal(resolvePackedFeed({ url: 'https://gitee.com/org/repo/releases' }).url, 'https://gitee.com/org/repo/releases/')
assert.equal(resolvePackedFeed({ feedKind: 'local', url: 'https://gitee.com/org/repo/releases' }).kind, 'local')
assert.equal(resolvePackedFeed({ url: 'https://cdn.example.com/updates' }).kind, 'remote')
assert.equal(resolvePackedFeed({ url: 'https://cdn.example.com/updates' }).url, 'https://cdn.example.com/updates/')
console.log('update-config.test.js passed')
