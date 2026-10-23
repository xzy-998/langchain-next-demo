const http = require('node:http')
const { performance } = require('node:perf_hooks')

// 只探测已登记服务的回环端口；相对路径不能改变目标，不跟随重定向。
async function checkLocalService(port, checkPath = '/') {
  if (typeof checkPath !== 'string' || !checkPath.startsWith('/') || checkPath.startsWith('//') || /[\r\n\0]/.test(checkPath) || checkPath.length > 2048) throw new Error('检查路径必须为 / 开头的站内路径')
  const started = performance.now()
  const url = `http://127.0.0.1:${port}${checkPath}`
  return new Promise(resolve => {
    let timer
    let settled = false
    // 每次探测只产生一次结果，响应头到达后即可判断，不下载响应内容。
    const finish = (statusCode, error = '') => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve({ url, healthy: statusCode >= 200 && statusCode < 300, statusCode, latencyMs: Math.round(performance.now() - started), checkedAt: new Date().toISOString(), error })
    }
    const request = http.get({ hostname: '127.0.0.1', port, path: checkPath, agent: false }, response => {
      finish(response.statusCode)
      response.destroy()
    })
    request.on('error', error => finish(null, error.message))
    // 总超时限制覆盖连接和响应头，避免慢速响应长期占用检查请求。
    timer = setTimeout(() => request.destroy(new Error('健康检查超时（3 秒）')), 3000)
  })
}

module.exports = { checkLocalService }
