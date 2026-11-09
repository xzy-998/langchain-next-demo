// 校验桌面窗口加载的前端地址，避免通过输入地址切换到非网页协议。
function normalizeRendererUrl(value) {
  try {
    const url = new URL(String(value || '').trim())
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('不支持的地址协议')
    return url.href
  } catch {
    throw new Error('请输入完整的前端 HTTP(S) 地址，例如 http://localhost:33000/')
  }
}

// 手动地址直接连接；未输入时才启动前端并读取其实际地址。
async function resolveRendererUrl({ manualAddress, startFrontend }) {
  if (manualAddress) return normalizeRendererUrl(manualAddress)
  return normalizeRendererUrl(await startFrontend())
}

module.exports = { normalizeRendererUrl, resolveRendererUrl }
