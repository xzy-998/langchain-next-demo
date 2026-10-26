import { load as loadAmapSdk } from '@amap/amap-jsapi-loader'

interface amapLoaderOptions {
  key?: string
  securityCode?: string
  version?: string
  plugins?: string[]
}

const loaderPromises = new Map<string, Promise<any>>()
let loaderBaseConfig = ''
let locaPromise: Promise<any> | null = null
let amapUiPromise: Promise<any> | null = null

/** 读取当前高德 SDK 的 Key 和安全密钥，并校验配置完整性。 */
function getCredentials(options: amapLoaderOptions = {}): { key: string; securityCode: string } {
  const key = options.key || import.meta.env.VITE_AMAP_KEY || ''
  const securityCode = options.securityCode || import.meta.env.VITE_AMAP_SECURITY_CODE || ''
  if (!key || !securityCode) throw new Error('缺少高德地图 Key 或安全密钥，请检查 .env.local 配置')
  return { key, securityCode }
}

/** 通过脚本标签加载一个浏览器 SDK，并在失败时移除脚本节点。 */
function loadExternalScript(url: string, attributeName: string, attributeValue: string): Promise<void> {
  const existing = document.querySelector<HTMLScriptElement>(`script[data-${attributeName}="${attributeValue}"]`)
  if (existing) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = url
    script.async = true
    script.setAttribute(`data-${attributeName}`, attributeValue)
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(new Error(`高德扩展 SDK 加载失败：${attributeValue}`))
    }
    document.head.appendChild(script)
  })
}

/** 加载高德地图 SDK，并复用相同配置的加载结果。 */
export function loadAmap(options: amapLoaderOptions = {}): Promise<any> {
  let credentials: { key: string; securityCode: string }
  try {
    credentials = getCredentials(options)
  } catch (error) {
    return Promise.reject(error)
  }
  const { key, securityCode } = credentials

  const baseConfig = JSON.stringify({ key, securityCode, version: options.version || '2.0' })
  if (loaderBaseConfig && loaderBaseConfig !== baseConfig) {
    return Promise.reject(new Error('同一页面不能混用不同的高德地图 Key、安全密钥或 SDK 版本'))
  }
  if (!loaderBaseConfig) {
    loaderBaseConfig = baseConfig
    window._AMapSecurityConfig = { securityJsCode: securityCode }
  }
  const plugins = [...(options.plugins || [])].sort()
  const cacheKey = JSON.stringify({ baseConfig, plugins })
  const cachedPromise = loaderPromises.get(cacheKey)
  if (cachedPromise) return cachedPromise

  const loaderPromise = loadAmapSdk({
    key,
    version: options.version || '2.0',
    plugins,
  }).catch((error) => {
    loaderPromises.delete(cacheKey)
    throw error instanceof Error ? error : new Error('高德地图 SDK 加载失败')
  })
  loaderPromises.set(cacheKey, loaderPromise)

  return loaderPromise
}

/** 加载 Loca 2.0 数据可视化 SDK，并复用相同页面的加载结果。 */
export function loadLoca(options: amapLoaderOptions = {}): Promise<any> {
  if (locaPromise) return locaPromise
  let credentials: { key: string; securityCode: string }
  try {
    credentials = getCredentials(options)
  } catch (error) {
    return Promise.reject(error)
  }
  locaPromise = loadAmap(options)
    .then(() => {
      if ((window as any).Loca) return (window as any).Loca
      const version = '2.0.0'
      const url = `https://webapi.amap.com/loca?v=${version}&key=${encodeURIComponent(credentials.key)}`
      return loadExternalScript(url, 'amap-loca-version', version).then(() => {
        const loca = (window as any).Loca
        if (!loca) throw new Error('Loca 2.0 SDK 未暴露全局对象')
        return loca
      })
    })
    .catch((error) => {
      locaPromise = null
      throw error instanceof Error ? error : new Error('Loca 2.0 SDK 加载失败')
    })
  return locaPromise
}

/** 加载 AMapUI 高级组件 SDK，并复用相同页面的加载结果。 */
export function loadAmapUi(options: amapLoaderOptions = {}): Promise<any> {
  if (amapUiPromise) return amapUiPromise
  amapUiPromise = loadAmap(options)
    .then(() => {
      if ((window as any).AMapUI) return (window as any).AMapUI
      const version = '1.1'
      const url = `https://webapi.amap.com/ui/${version}/main.js?v=${version}`
      return loadExternalScript(url, 'amap-ui-version', version).then(() => {
        const amapUi = (window as any).AMapUI
        if (!amapUi) throw new Error('AMapUI SDK 未暴露全局对象')
        return amapUi
      })
    })
    .catch((error) => {
      amapUiPromise = null
      throw error instanceof Error ? error : new Error('AMapUI SDK 加载失败')
    })
  return amapUiPromise
}
