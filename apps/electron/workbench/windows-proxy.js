const { execFile } = require('node:child_process')
const { promisify } = require('node:util')

const execFileAsync = promisify(execFile)

// 从 Windows WinHTTP 输出中读取代理地址。
function parseWinHttpProxy (output) {
  const match = String(output || '').match(/(?:Proxy Server\(s\)|代理服务器)\s*:\s*([^\r\n]+)/i)
  if (!match) return ''
  const value = match[1].trim().split(';')[0].trim()
  return /^https?:\/\//i.test(value) ? value : `http://${value}`
}

// 读取 Windows 当前 WinHTTP 代理设置。
async function readWinHttpProxy () {
  const result = await execFileAsync('netsh', ['winhttp', 'show', 'proxy'], { windowsHide: true })
  return parseWinHttpProxy(result.stdout)
}

module.exports = { parseWinHttpProxy, readWinHttpProxy }
