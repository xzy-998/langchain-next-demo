function isMissingUpdateMetadata (error) {
  const message = error instanceof Error ? error.message : String(error || '')
  if (!/404\s+Not\s+Found/i.test(message)) return false
  return /\.ya?ml/i.test(message) || /Cannot find channel/i.test(message)
}

function isCheckTimeoutError (error) {
  if (isMissingUpdateMetadata(error)) return false
  const code = error && error.code
  if (code === 'ERR_UPDATE_CHECK_TIMEOUT' || code === 'ETIMEDOUT' || code === 'ERR_CONNECTION_TIMED_OUT') return true
  const message = error instanceof Error ? error.message : String(error || '')
  return /检查更新超时|timed out|ETIMEDOUT|ERR_CONNECTION_TIMED_OUT|net::ERR_TIMED_OUT|net::ERR_CONNECTION_TIMED_OUT/i.test(message)
}

function createUpdateErrorMessage (error) {
  if (isMissingUpdateMetadata(error)) {
    return {
      type: 'info',
      title: '暂无可用更新',
      message: '没有找到更新文件。',
      detail: '本地更新请先生成安装包。若填写了自动更新地址，请确认该目录能匿名下载 latest.yml（不是 stable.yml）和安装包。'
    }
  }
  if (isCheckTimeoutError(error)) {
    return {
      type: 'error',
      title: '检查更新超时',
      message: '连接更新服务器时间过长，请检查网络后重试。',
      detail: error instanceof Error ? error.message : String(error || '')
    }
  }
  return {
    type: 'error',
    title: '更新失败',
    message: '无法获取或下载新版本。',
    detail: error instanceof Error ? error.message : String(error || '未知错误')
  }
}

module.exports = {
  createUpdateErrorMessage,
  isCheckTimeoutError,
  isMissingUpdateMetadata
}
