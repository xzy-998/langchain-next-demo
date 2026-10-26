const baseUrl = import.meta.env.BASE_URL
const resourceList = [
  { type: 'style', url: `${baseUrl}luckyexcelConfig/pluginsCss.css` },
  { type: 'style', url: `${baseUrl}luckyexcelConfig/plugins.css` },
  { type: 'style', url: `${baseUrl}luckyexcelConfig/luckysheet.css` },
  { type: 'style', url: `${baseUrl}luckyexcelConfig/iconfont.css` },
  { type: 'script', url: `${baseUrl}luckyexcelConfig/plugin.js` },
  { type: 'script', url: `${baseUrl}luckyexcelConfig/luckysheet.umd.js` },
] as const

let loadPromise: Promise<void> | null = null
const overrideStyleId = 'base-luckysheet-overrides'

declare global {
  interface Window {
    luckysheet?: {
      create: (options: Record<string, unknown>) => void
      destroy?: () => void
    }
  }
}

/** 加载单个 Luckysheet 样式或脚本资源。 */
function loadResource(resource: (typeof resourceList)[number]): Promise<void> {
  return new Promise((resolve, reject) => {
    const selector = `[data-luckysheet-resource="${resource.url}"]`
    const existed = document.head.querySelector<HTMLLinkElement | HTMLScriptElement>(selector)
    if (existed) {
      if (existed.dataset.luckysheetLoaded === 'true') resolve()
      else {
        existed.addEventListener('load', () => resolve(), { once: true })
        existed.addEventListener('error', () => reject(new Error(`Luckysheet 资源加载失败：${resource.url}`)), { once: true })
      }
      return
    }

    if (resource.type === 'style') {
      const element = document.createElement('link')
      element.dataset.luckysheetResource = resource.url
      element.onload = () => {
        element.dataset.luckysheetLoaded = 'true'
        resolve()
      }
      element.onerror = () => {
        element.remove()
        reject(new Error(`Luckysheet 资源加载失败：${resource.url}`))
      }
      element.rel = 'stylesheet'
      element.href = resource.url
      document.head.appendChild(element)
      return
    }

    const element = document.createElement('script')
    element.dataset.luckysheetResource = resource.url
    element.onload = () => {
      element.dataset.luckysheetLoaded = 'true'
      resolve()
    }
    element.onerror = () => {
      element.remove()
      reject(new Error(`Luckysheet 资源加载失败：${resource.url}`))
    }
    element.src = resource.url
    document.head.appendChild(element)
  })
}

/** 注入只读预览修正规则，避免参考样式请求未提供的图片和字体。 */
function addPreviewOverrideStyle(): void {
  if (document.getElementById(overrideStyleId)) return
  const style = document.createElement('style')
  style.id = overrideStyleId
  style.textContent = '.luckysheetLoaderGif{background-image:none!important}.fa{font-family:inherit!important}'
  document.head.appendChild(style)
}

/** 按顺序加载 Luckysheet 所需的样式与脚本。 */
export function loadLuckysheetResources(): Promise<void> {
  if (!loadPromise) {
    loadPromise = resourceList
      .reduce((promise, resource) => promise.then(() => loadResource(resource)), Promise.resolve())
      .then(() => addPreviewOverrideStyle())
      .catch((error) => {
        loadPromise = null
        throw error
      })
  }
  return loadPromise
}

/** 销毁当前 Luckysheet 工作簿实例。 */
export function destroyLuckysheet(): void {
  window.luckysheet?.destroy?.()
}
