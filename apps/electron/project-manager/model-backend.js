require('reflect-metadata')
const { Module } = require('@nestjs/common')
const { NestFactory } = require('@nestjs/core')
const { validateSite, validateConfig } = require('./nginx')

// 仅按用户给出的模型设置增强草稿，对外请求限于站点参数和当前配置。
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
  // 网关返回错误页等非 JSON 内容时给出可操作提示，不直接暴露解析异常。
  let data
  try { data = await response.json() } catch { throw new Error('模型服务返回了无法解析的响应，请检查接口地址是否正确') }
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('模型没有返回可用文本')
  let result
  try { result = JSON.parse(content.replace(/^\s*```(?:json)?\s*/, '').replace(/\s*```\s*$/, '')) } catch { throw new Error('模型未返回约定的 JSON 配置，请重新生成') }
  if (Array.isArray(result.missingParameters) && result.missingParameters.length) throw new Error(`请补充：${result.missingParameters.join('、')}`)
  if (typeof result.config !== 'string' || !result.config.trim() || typeof result.explanation !== 'string') throw new Error('模型返回的配置字段不完整')
  validateConfig(result.config)
  return { config: result.config, explanation: result.explanation }
}

const modelProvider = Symbol('nginx-model')
class ModelModule {}
Module({ providers: [{ provide: modelProvider, useValue: enhanceNginx }] })(ModelModule)

// 初始化 Nest 容器，通过 Electron 私有父端通道处理模型请求。
async function startModelBackend(parentPort) {
  const application = await NestFactory.createApplicationContext(ModelModule, { logger: false, abortOnError: false })
  const enhance = application.get(modelProvider)
  // 请求 ID 对应本次调用，返回结果时保持原有错误提示。
  parentPort.on('message', async ({ data }) => {
    if (data?.type !== 'model:enhance' || typeof data.id !== 'string') return
    try {
      const value = await enhance(data.request, data.settings)
      parentPort.postMessage({ type: 'model:result', id: data.id, ok: true, value })
    } catch (error) {
      parentPort.postMessage({ type: 'model:result', id: data.id, ok: false, error: error.message })
    }
  })
  parentPort.postMessage({ type: 'model:ready' })
  return application
}

if (process.parentPort) {
  startModelBackend(process.parentPort).catch(error => {
    process.parentPort.postMessage({ type: 'model:startup-error', error: error.message })
    process.exitCode = 1
  })
}

module.exports = { startModelBackend }
