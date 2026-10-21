const assert = require('assert')
const { createUpdateErrorMessage, isCheckTimeoutError, isMissingUpdateMetadata } = require("./update-error")
const { getElectronUpdaterFeedChannel, normalizeReleaseChannel } = require("./update-channel")

assert.strictEqual(isCheckTimeoutError({ code: 'ERR_UPDATE_CHECK_TIMEOUT', message: '检查更新超时' }), true)
assert.strictEqual(isCheckTimeoutError(new Error('net::ERR_CONNECTION_TIMED_OUT')), true)
assert.strictEqual(isCheckTimeoutError(new Error('Request has been aborted by the server')), false)

const headerTimeout = new Error('Cannot find channel "stable.yml" update info: HttpError: 404 Not Found\nHeaders: {\n  "keep-alive": "timeout=5"\n}')
assert.strictEqual(isCheckTimeoutError(headerTimeout), false)
assert.strictEqual(isMissingUpdateMetadata(headerTimeout), true)
assert.strictEqual(createUpdateErrorMessage(headerTimeout).title, '暂无可用更新')

const timeoutMessage = createUpdateErrorMessage(Object.assign(new Error('检查更新超时'), { code: 'ERR_UPDATE_CHECK_TIMEOUT' }))
assert.strictEqual(timeoutMessage.title, '检查更新超时')
assert.match(timeoutMessage.message, /连接更新服务器时间过长/)

assert.equal(normalizeReleaseChannel('stable'), 'stable')
assert.equal(getElectronUpdaterFeedChannel('stable'), 'latest')
assert.equal(getElectronUpdaterFeedChannel('beta'), 'latest')

console.log('update-error.test.js passed')
