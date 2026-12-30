const nodeCrypto = require('node:crypto')
const fsSync = require('node:fs')
const path = require('node:path')

// 敏感字段落盘加密：数据目录放 32 字节本机密钥文件，AES-256-GCM 加密，格式 enc:v1:<iv>:<tag>:<密文>。
// 主进程与后端服务进程（utilityProcess）都用同一数据目录下的 secret.key，格式保持一致。
const PREFIX = 'enc:v1:'
const KEY_FILE = 'secret.key'
const keysByDirectory = new Map()
// 敏感字段正常远小于该上限；超长内容拒绝加密并清理，避免 Base64 转换超过运行时的字符串长度上限。
const MAX_SECRET_PLAINTEXT_LENGTH = 32 * 1024 * 1024
const MAX_SECRET_STORED_LENGTH = 48 * 1024 * 1024
const MAX_DECRYPT_LAYERS = 32

// 字段名含 apikey/secret/token/password/credential/auth 即视为敏感（api-key 连字符变体也算）；
// env/headers 这类专用于携带凭据的容器整体视为敏感；容器（如 apiKeys 映射）整体视为敏感。
const SECRET_KEY_PATTERN = /api[-_]?key|secret|token|password|credential|auth|^headers$|^env$/i

function loadKey (directory) {
  const resolved = path.resolve(directory)
  const cached = keysByDirectory.get(resolved)
  if (cached) return cached
  const file = path.join(resolved, KEY_FILE)
  let key
  try {
    key = fsSync.readFileSync(file)
  } catch { key = null }
  if (!key || key.length !== 32) {
    key = nodeCrypto.randomBytes(32)
    fsSync.mkdirSync(resolved, { recursive: true })
    // Windows 忽略 POSIX 位，尽力而为；目录本身在用户数据区内受系统权限保护。
    try { fsSync.writeFileSync(file, key, { mode: 0o600 }) } catch (error) { fsSync.writeFileSync(file, key) }
  }
  keysByDirectory.set(resolved, key)
  return key
}

// 供数据目录搬迁时清理旧目录的密钥缓存。
function forgetKey (directory) {
  keysByDirectory.delete(path.resolve(directory))
}

function encryptValue (directory, plain) {
  const text = String(plain)
  if (text.length > MAX_SECRET_PLAINTEXT_LENGTH) throw new Error('敏感字段内容过长，无法加密保存')
  const iv = nodeCrypto.randomBytes(12)
  const cipher = nodeCrypto.createCipheriv('aes-256-gcm', loadKey(directory), iv)
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  return `${PREFIX}${iv.toString('base64')}:${cipher.getAuthTag().toString('base64')}:${encrypted.toString('base64')}`
}

// 解密单层密文；参数缺失、密钥不匹配或内容损坏时返回空串。
function decryptOnce (directory, stored) {
  try {
    const [ivPart, tagPart, dataPart] = stored.slice(PREFIX.length).split(':')
    if (!ivPart || !tagPart || !dataPart) return ''
    const decipher = nodeCrypto.createDecipheriv('aes-256-gcm', loadKey(directory), Buffer.from(ivPart, 'base64'))
    decipher.setAuthTag(Buffer.from(tagPart, 'base64'))
    return Buffer.concat([decipher.update(Buffer.from(dataPart, 'base64')), decipher.final()]).toString('utf8')
  } catch {
    // 密钥不匹配（如手动恢复旧目录）时不抛错，清空让用户重新填写。
    return ''
  }
}

// 兼容历史版本对未修改敏感字段的重复加密：逐层解出明文，超过上限或仍为密文时按损坏清空。
function decryptValue (directory, stored) {
  if (typeof stored !== 'string' || !stored.startsWith(PREFIX)) return stored
  if (stored.length > MAX_SECRET_STORED_LENGTH) return ''
  let current = stored
  for (let depth = 0; depth < MAX_DECRYPT_LAYERS && current.startsWith(PREFIX); depth += 1) {
    if (current.length > MAX_SECRET_STORED_LENGTH) return ''
    const plain = decryptOnce(directory, current)
    if (!plain) return ''
    current = plain
  }
  return current.startsWith(PREFIX) ? '' : current
}

// 深遍历：命中敏感键名的字符串值被转换；敏感容器（对象/数组）内所有字符串叶子都被转换，其余原样保留（兼容旧明文数据）。
function transformSecrets (value, directory, mode, force = false) {
  if (Array.isArray(value)) return value.map((item) => transformSecrets(item, directory, mode, force))
  if (value && typeof value === 'object') {
    const next = {}
    for (const [key, child] of Object.entries(value)) {
      const sensitive = force || SECRET_KEY_PATTERN.test(key)
      if (sensitive && typeof child === 'string') {
        next[key] = child ? (mode === 'encrypt' ? encryptValue(directory, child) : decryptValue(directory, child)) : child
      } else if (child && typeof child === 'object') {
        next[key] = transformSecrets(child, directory, mode, sensitive)
      } else {
        next[key] = child
      }
    }
    return next
  }
  return value
}

function encryptTree (value, directory) {
  return transformSecrets(value, directory, 'encrypt')
}

function decryptTree (value, directory) {
  return transformSecrets(value, directory, 'decrypt')
}

module.exports = { encryptTree, decryptTree, forgetKey, SECRET_KEY_PATTERN }
