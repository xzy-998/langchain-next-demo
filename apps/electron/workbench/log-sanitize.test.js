const assert = require('assert')
const { sanitizeLogLine } = require('./diagnostic-report')

assert.ok(sanitizeLogLine('git clone https://user:gitee_token@gitee.com/org/repo.git').includes('//***:***@'))
assert.ok(sanitizeLogLine('GITEE_ACCESS_TOKEN=abcdefghijklmnopqrstuvwxyz012345').includes('[redacted]'))
assert.ok(!sanitizeLogLine('signtool sign /p hunter2 /f cert.pfx').includes('hunter2'))
assert.ok(sanitizeLogLine('SHA512 abcdef').includes('SHA512 abcdef'))
assert.equal(sanitizeLogLine('\u001B[32mready\u001B[0m'), 'ready')
assert.equal(
  sanitizeLogLine('\u001B[36mhttp://localhost:\u001B[1m1234\u001B[22m/\u001B[39m'),
  'http://localhost:1234/'
)

console.log('log-sanitize.test.js passed')
