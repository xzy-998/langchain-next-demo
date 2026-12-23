// 桌面端深度链接协议解析：主进程只接受本应用协议、会话主机名与合法令牌。
const DEEP_LINK_SCHEME = 'code998'
const DEEP_LINK_MAX_LINK_LENGTH = 28000
const DEEP_LINK_TOKEN_PATTERN = /^[zp]\.[A-Za-z0-9_-]{32,27900}$/

function normalizeChatDeepLink (value) {
  let text = String(value || '').trim()
  if (!text || text.length > DEEP_LINK_MAX_LINK_LENGTH) return ''
  if (text.length >= 2 && ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'")))) {
    text = text.slice(1, -1).trim()
  }
  try {
    const url = new URL(text)
    if (url.protocol.toLowerCase() !== `${DEEP_LINK_SCHEME}:`) return ''
    if (url.hostname.toLowerCase() !== 'chat' || url.port) return ''
    const token = url.searchParams.get('dl') || ''
    if (!DEEP_LINK_TOKEN_PATTERN.test(token)) return ''
    return `${DEEP_LINK_SCHEME}://chat?dl=${token}`
  } catch {
    return ''
  }
}

function isChatDeepLink (value) {
  return Boolean(normalizeChatDeepLink(value))
}

function extractDeepLinkFromArgv (argv) {
  if (!Array.isArray(argv)) return ''
  for (const arg of argv) {
    const link = normalizeChatDeepLink(arg)
    if (link) return link
  }
  return ''
}

module.exports = {
  DEEP_LINK_SCHEME,
  DEEP_LINK_MAX_LINK_LENGTH,
  normalizeChatDeepLink,
  isChatDeepLink,
  extractDeepLinkFromArgv
}
