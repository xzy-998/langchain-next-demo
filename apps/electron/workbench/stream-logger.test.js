const assert = require('assert')
const { createStreamLogger, formatCommandLabel } = require('./stream-logger')

function createClock () {
  let current = 0
  const timers = new Map()
  let nextId = 1
  return {
    now: () => current,
    setInterval (callback) {
      const id = nextId
      nextId += 1
      timers.set(id, callback)
      return id
    },
    clearInterval (id) {
      timers.delete(id)
    },
    tick (ms) {
      current += ms
      for (const callback of [...timers.values()]) callback()
    }
  }
}

const lines = []
const clock = createClock()
const logger = createStreamLogger((line) => lines.push(line), {
  label: 'git clone',
  heartbeatMs: 1000,
  progressMs: 500,
  now: clock.now,
  setInterval: clock.setInterval,
  clearInterval: clock.clearInterval
})

logger.write('hello\nworld\n')
assert.deepStrictEqual(lines, ['hello', 'world'])

logger.write('Receiving objects:   1%')
logger.write('\rReceiving objects:  40%')
assert.deepStrictEqual(lines, ['hello', 'world'])
clock.tick(500)
logger.write('\rReceiving objects:  80%\n')
assert.ok(lines.includes('Receiving objects:  80%'))

const beforeHeartbeat = lines.length
// 未达到心跳间隔时保持安静，刚达到间隔时应立即输出等待状态。
clock.tick(999)
assert.strictEqual(lines.length, beforeHeartbeat)
clock.tick(1)
assert.ok(lines.some((line) => line.includes('仍在执行：git clone')))

logger.write('done\n')
logger.flush()
assert.ok(lines.includes('done'))
const afterFlush = lines.length
clock.tick(5000)
assert.strictEqual(lines.length, afterFlush)

assert.strictEqual(formatCommandLabel('git', ['clone', 'https://gitee.com/demo.git']), 'git clone https://gitee.com/demo.git')
assert.ok(formatCommandLabel('cmd.exe', ['/d', '/s', '/c', 'npm.cmd', 'run', 'build', '--', '--outDir', 'dist']).includes('...'))

console.log('stream-logger.test.js passed')
