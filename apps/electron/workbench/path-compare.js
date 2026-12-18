const path = require('node:path')

// 统一路径比较：Windows 忽略盘符大小写，避免授权目录被误判。
function comparablePath (targetPath) {
  const resolved = path.resolve(String(targetPath || ''))
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

module.exports = { comparablePath }
