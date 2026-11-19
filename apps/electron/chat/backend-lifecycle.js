const { randomUUID } = require('node:crypto')

// 先请求后端释放调度器和子进程，收到对应确认或实际退出后才结束主应用。
function stopChatBackend (child, timeoutMs = 10000) {
  if (!child) return Promise.resolve()
  return new Promise(resolve => {
    const requestId = randomUUID()
    let finished = false
    // 结束同一等待时释放所有监听，避免重复退出累积事件。
    function finish () {
      if (finished) return
      finished = true
      clearTimeout(timer)
      child.removeListener('message', onMessage)
      child.removeListener('exit', finish)
      child.removeListener('spawn', requestShutdown)
      resolve()
    }
    // 只接收本次关停请求的确认，不把启动地址或旧消息当成已释放。
    function onMessage (message) { if (message?.type === 'chat-backend:stopped' && message.requestId === requestId) finish() }
    // 进程派生后才发送消息，加载中关窗也会等待本次子进程停止。
    function requestShutdown () {
      try { child.postMessage({ type: 'chat-backend:shutdown', requestId }) }
      catch { child.kill(); finish() }
    }
    const timer = setTimeout(() => { child.kill(); finish() }, timeoutMs)
    child.on('message', onMessage)
    child.once('exit', finish)
    if (child.pid) requestShutdown()
    else child.once('spawn', requestShutdown)
  })
}

// UtilityProcess 使用父端消息控制正常关闭，重复消息共享一次关闭过程。
function registerBackendShutdown (parentPort, close) {
  let closing
  // 后端关闭完成后返回精确确认，主进程不会在命令仍执行时直接终止服务。
  function onMessage (event) {
    const message = event.data
    if (message?.type !== 'chat-backend:shutdown') return
    if (!closing) closing = Promise.resolve().then(close)
    void closing.then(() => parentPort.postMessage({ type: 'chat-backend:stopped', requestId: message.requestId })).catch(error => { console.error('应用服务关闭失败', error) })
  }
  parentPort.on('message', onMessage)
  return () => parentPort.removeListener('message', onMessage)
}

module.exports = { stopChatBackend, registerBackendShutdown }
