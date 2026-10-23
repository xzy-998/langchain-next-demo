const fs = require('node:fs/promises')
const path = require('node:path')
const crypto = require('node:crypto')
const { runProcess } = require('./process')

// 校验用户明确填写的站点参数，本地生成不依赖描述或模型设置。
function validateSite(request) {
  if (!request.serverName || !/^[\w.*-]+(?:\s+[\w.*-]+)*$/.test(request.serverName)) throw new Error('请填写明确的域名或 localhost')
  const port = Number(request.port)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('请填写有效的监听端口')
  // 静态站点要求绝对目录，反向代理要求明确的 HTTP(S) 上游。
  if (request.mode === 'static') {
    quotePath(request.directory, '静态目录')
  } else if (request.mode === 'proxy') {
    let upstream
    try { upstream = new URL(request.upstream) } catch { throw new Error('请填写完整的上游 HTTP 地址') }
    if (!['http:', 'https:'].includes(upstream.protocol) || upstream.username || upstream.password || upstream.hash || /[$\x00-\x1f\x7f]/.test(request.upstream)) throw new Error('上游必须是无凭据、无变量和片段的 HTTP(S) 地址')
  } else throw new Error('请选择静态站点或反向代理')
  if (request.tls && (!request.certificate || !request.certificateKey)) throw new Error('HTTPS 必须填写实际证书和私钥路径')
  if (request.tls) { quotePath(request.certificate, '证书'); quotePath(request.certificateKey, '私钥') }
}

// 路径使用 Nginx 支持的引号及斜杠，拒绝相对路径、控制字符和动态变量。
function quotePath(value, label) {
  if (typeof value !== 'string' || !value || (!path.posix.isAbsolute(value) && !/^(?:[a-z]:[\\/]|\\\\)/i.test(value))) throw new Error(`${label}必须填写绝对路径`)
  if (/[$\x00-\x1f\x7f]/.test(value)) throw new Error(`${label}不能包含控制字符或 Nginx 变量`)
  const normalized = /^(?:[a-z]:[\\/]|\\\\)/i.test(value) ? value.replace(/\\/g, '/') : value
  return `"${normalized.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}

// 根据明确参数在本机生成完整配置；仅勾选的功能生效，不访问网络或读取 Key。
async function generateNginx(request) {
  validateSite(request)
  const lines = [
    '# 本地生成的配置草稿，应用前请执行 nginx -t 校验。',
    'worker_processes auto;', 'error_log logs/error.log warn;', 'pid logs/nginx.pid;', '',
    'events {', '    worker_connections 1024;', '}', '',
    'http {', '    types {',
    '        text/html html htm;', '        text/css css;', '        text/plain txt;',
    '        application/javascript js mjs;', '        application/json json;',
    '        application/wasm wasm;', '        image/svg+xml svg;', '        image/png png;',
    '        image/jpeg jpg jpeg;', '        image/gif gif;', '        image/webp webp;',
    '        image/avif avif;', '        image/x-icon ico;', '        font/woff woff;', '        font/woff2 woff2;',
    '    }', '    default_type application/octet-stream;', '    access_log logs/access.log;',
    '    sendfile on;', '    keepalive_timeout 65;', ''
  ]
  const features = [request.mode === 'static' ? '静态站点' : '反向代理']
  // 普通 HTTP 代理不增加 Upgrade 配置，明确启用 WebSocket 才生成映射。
  if (request.mode === 'proxy' && request.websocket === true) {
    lines.push('    map $http_upgrade $connection_upgrade {', '        default upgrade;', "        '' close;", '    }', '')
    features.push('WebSocket')
  }
  lines.push('    server {', `        listen ${Number(request.port)}${request.tls ? ' ssl' : ''};`, `        server_name ${request.serverName};`)
  // HTTPS 使用用户给出的端口和证书，不推断其他监听或证书位置。
  if (request.tls) {
    lines.push(`        ssl_certificate ${quotePath(request.certificate, '证书')};`, `        ssl_certificate_key ${quotePath(request.certificateKey, '私钥')};`, '        ssl_protocols TLSv1.2 TLSv1.3;')
    features.push('HTTPS')
  }
  // 压缩独立于站点类型，只在用户勾选时生效。
  if (request.gzip === true) {
    lines.push('        gzip on;', '        gzip_vary on;', '        gzip_min_length 1024;', '        gzip_types text/plain text/css application/javascript application/json application/xml image/svg+xml;')
    features.push('gzip 压缩')
  }
  // 静态目录负责文件与页面回退，代理模式只转发到已声明上游。
  if (request.mode === 'static') {
    lines.push(`        root ${quotePath(request.directory, '静态目录')};`, '        index index.html;', '', '        location / {', `            try_files $uri $uri/ ${request.historyFallback === true ? '/index.html' : '=404'};`, '        }')
    if (request.historyFallback === true) features.push('Vue history 回退')
    if (request.cacheStatic === true) {
      lines.push('', '        location ~* \\.(?:css|js|mjs|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf)$ {', '            try_files $uri =404;', '            expires 1d;', '        }')
      features.push('静态资源缓存一天')
    }
  } else {
    const upstream = new URL(request.upstream)
    lines.push('', '        location / {', `            proxy_pass "${upstream.href}";`, '            proxy_http_version 1.1;', '            proxy_set_header Host $proxy_host;', '            proxy_set_header X-Real-IP $remote_addr;', '            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;', '            proxy_set_header X-Forwarded-Proto $scheme;')
    if (upstream.protocol === 'https:') lines.push('            proxy_ssl_server_name on;')
    if (request.websocket === true) lines.push('            proxy_set_header Upgrade $http_upgrade;', '            proxy_set_header Connection $connection_upgrade;')
    lines.push('        }')
  }
  lines.push('    }', '}', '')
  const config = lines.join('\n')
  validateConfig(config)
  return { config, explanation: `本地生成，无需模型。已启用：${features.join('、')}。配置来自当前表单参数，应用前仍需真实 Nginx 校验。` }
}

// 仅在用户主动增强当前草稿时调用兼容模型；请求不携带项目根路径和本机执行设置。
async function enhanceNginx(request, settings) {
  validateSite(request)
  if (!request.description?.trim()) throw new Error('请填写 AI 增强需求')
  if (!request.config?.trim()) throw new Error('请先生成本地配置，再使用 AI 增强')
  validateConfig(request.config)
  if (!settings.baseUrl || !settings.model || !settings.apiKey) throw new Error('AI 增强需要在连接设置中配置模型地址、模型名和 Key；本地生成无需配置')
  const base = new URL(settings.baseUrl)
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password) throw new Error('模型地址必须是 HTTP(S) 地址')
  const response = await fetch(`${base.toString().replace(/\/$/, '')}/chat/completions`, {
    method: 'POST', signal: AbortSignal.timeout(90000),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.apiKey}` },
    body: JSON.stringify({
      model: settings.model,
      messages: [
        { role: 'system', content: '你是 Nginx 配置工程师。根据明确站点参数和增强需求修改当前配置，返回可直接 nginx -t 检查的完整 nginx.conf，保留 events 和 http。仅输出 JSON 对象，字段 config（配置字符串）、explanation（中文理由字符串）、missingParameters（缺少的关键参数字符串数组）。不得编造域名、路径、证书、端口和上游。需要额外参数时返回空 config 并填写 missingParameters。不得生成 shell 命令、load_module、include、Lua、Perl、JS 或其他可执行扩展指令。使用相对日志路径 logs/error.log、logs/access.log 和 logs/nginx.pid，MIME 类型直接写在配置中。static 使用指定目录，proxy 使用指定上游。只添加用户明确要求的行为，并说明相对当前草稿的改动。' },
        { role: 'user', content: JSON.stringify({ description: request.description, config: request.config, site: { mode: request.mode, serverName: request.serverName, port: request.port, directory: request.directory, upstream: request.upstream, tls: request.tls, certificate: request.certificate, certificateKey: request.certificateKey, historyFallback: request.historyFallback, websocket: request.websocket, gzip: request.gzip, cacheStatic: request.cacheStatic } }) }
      ], temperature: 0.2
    })
  })
  if (!response.ok) { await response.body?.cancel(); throw new Error(`模型请求失败，HTTP ${response.status}；请检查模型配置及网络`) }
  const data = await response.json()
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('模型没有返回可用文本')
  let result
  try { result = JSON.parse(content.replace(/^\s*```(?:json)?\s*/, '').replace(/\s*```\s*$/, '')) } catch { throw new Error('模型未返回约定的 JSON 配置，请重新生成') }
  if (Array.isArray(result.missingParameters) && result.missingParameters.length) throw new Error(`请补充：${result.missingParameters.join('、')}`)
  if (typeof result.config !== 'string' || !result.config.trim() || typeof result.explanation !== 'string') throw new Error('模型返回的配置字段不完整')
  validateConfig(result.config)
  return { config: result.config, explanation: result.explanation }
}

// 限制配置体积及可执行扩展；真正语法与证书校验仍交给 Nginx。
function validateConfig(config) {
  if (typeof config !== 'string' || !config.trim()) throw new Error('配置内容为空')
  if (Buffer.byteLength(config) > 512 * 1024) throw new Error('Nginx 配置超过 512KB')
  const directives = config.replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|#[^\r\n]*/g, ' ')
  if (/(?:^|[;{}])\s*(?:load_module|include|perl\w*|\w*lua\w*|js_\w*)\b/m.test(directives)) throw new Error('配置包含未允许的外部加载或可执行扩展指令')
}

// 使用用户指定的安装目录创建临时配置，调用真实 -t 后只删除本次临时文件。
async function checkNginx(request, execute = runProcess) {
  validateConfig(request.config)
  if (!request.executable?.trim() || !request.prefix?.trim()) throw new Error('请填写 Nginx 可执行文件和安装目录')
  const prefix = await fs.realpath(request.prefix)
  await fs.mkdir(path.join(prefix, 'logs'), { recursive: true })
  const temporary = path.join(prefix, `.manager-check-${crypto.randomUUID()}.conf`)
  await fs.writeFile(temporary, request.config, { flag: 'wx' })
  try {
    const result = await execute(request.executable, ['-t', '-p', `${prefix}${path.sep}`, '-c', temporary], { cwd: prefix, timeout: 15000 })
    return { valid: true, output: result.output }
  } finally { await fs.unlink(temporary).catch(() => {}) }
}

// 相邻临时文件写完后再替换，写入失败不会截断原配置，并保留原文件权限。
async function replaceConfig(target, config) {
  const temporary = `${target}.manager-${crypto.randomUUID()}.tmp`
  const stat = await fs.stat(target).catch(error => { if (error.code === 'ENOENT') return null; throw error })
  try {
    await fs.writeFile(temporary, config, { flag: 'wx', ...(stat ? { mode: stat.mode } : {}) })
    await fs.rename(temporary, target)
  } finally { await fs.unlink(temporary).catch(() => {}) }
}

// 每次应用都重新校验当前内容，备份后写入，重载失败恢复磁盘配置。
async function applyNginx(request, execute = runProcess) {
  if (!request.target || !path.isAbsolute(request.target)) throw new Error('请填写配置文件的绝对路径')
  const checked = await checkNginx(request, execute)
  const target = path.resolve(request.target)
  const previous = await fs.readFile(target).catch(error => { if (error.code === 'ENOENT') return null; throw error })
  const backup = previous ? `${target}.backup-${Date.now()}` : ''
  if (backup) await fs.writeFile(backup, previous, { flag: 'wx' })
  await replaceConfig(target, request.config)
  try {
    if (request.reload) await execute(request.executable, ['-s', 'reload', '-p', `${path.resolve(request.prefix)}${path.sep}`, '-c', target], { cwd: request.prefix, timeout: 15000 })
  } catch (error) {
    if (previous) await replaceConfig(target, previous)
    else await fs.unlink(target)
    throw new Error(`Nginx 重载失败，已恢复磁盘配置：${error.message}`)
  }
  return { ...checked, target, backup, reloaded: Boolean(request.reload) }
}

module.exports = { generateNginx, enhanceNginx, checkNginx, applyNginx, validateConfig }
