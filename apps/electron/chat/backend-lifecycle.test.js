const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const { stopChatBackend, registerBackendShutdown } = require('./backend-lifecycle')

// 使用真实事件边界验证父子进程关停协议，关闭确认前不得直接结束服务。
async function main () {
  const child = new EventEmitter()
  const port = new EventEmitter()
  let closeCount = 0
  let killed = 0
  child.pid = 123
  child.kill = () => { killed++; child.pid = undefined; child.emit('exit', 0) }
  child.postMessage = data => { port.emit('message', { data }) }
  port.postMessage = data => { child.emit('message', data) }
  const cleanup = registerBackendShutdown(port, async () => { closeCount++ })
  await stopChatBackend(child, 1000)
  assert.equal(closeCount, 1)
  assert.equal(killed, 0)
  assert.equal(child.listenerCount('message'), 0)
  assert.equal(child.listenerCount('exit'), 0)
  port.emit('message', { data: { type: 'chat-backend:shutdown' } })
  await Promise.resolve()
  assert.equal(closeCount, 1)
  cleanup()
  const missing = new EventEmitter()
  missing.pid = 321
  missing.postMessage = () => undefined
  missing.kill = () => { killed++; missing.pid = undefined; missing.emit('exit', 1) }
  await stopChatBackend(missing, 10)
  assert.equal(killed, 1)

  // 加载页关窗时进程可能还在派生，必须等到可发送关停请求。
  const starting = new EventEmitter()
  let stopped = false
  let shutdownRequests = 0
  starting.postMessage = ({ requestId }) => {
    shutdownRequests++
    starting.emit('message', { type: 'chat-backend:stopped', requestId })
  }
  starting.kill = () => { killed++ }
  const startingStop = stopChatBackend(starting, 1000).then(() => { stopped = true })
  await Promise.resolve()
  assert.equal(stopped, false)
  starting.pid = 987
  starting.emit('spawn')
  await startingStop
  assert.equal(shutdownRequests, 1)
  assert.equal(starting.listenerCount('spawn'), 0)
  assert.equal(killed, 1)
  console.log('ok 内置后端关停握手、监听释放、重复关闭和超时结束')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
