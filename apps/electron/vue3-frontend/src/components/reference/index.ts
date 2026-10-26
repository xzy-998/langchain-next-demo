const vueFiles = import.meta.glob('./*/**/index.vue', { eager: true }) as Record<string, any>
const jsxFiles = import.meta.glob('./*/**/index.tsx', { eager: true }) as Record<string, any>

/** 从组件入口路径中读取组件目录名。 */
function getComponentName(path: string): string {
  const pathList = path.split('/')
  return pathList[pathList.length - 2] || ''
}

/** 汇总所有组件模块，供应用统一注册。 */
function collectComponents(): Record<string, any> {
  const componentModules: Record<string, any> = {}
  const files = { ...vueFiles, ...jsxFiles }

  Object.keys(files).forEach((path) => {
    const componentName = getComponentName(path)
    const component = files[path]?.default || files[path]
    componentModules[componentName] = component
  })

  return componentModules
}

export default collectComponents()
