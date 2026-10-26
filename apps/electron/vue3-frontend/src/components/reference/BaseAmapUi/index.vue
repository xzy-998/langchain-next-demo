<template>
  <div class="base-amap-ui" aria-live="polite">
    <span v-if="loading" class="base-amap-ui__state">AMapUI 加载中</span>
    <span v-else-if="errorMessage" class="base-amap-ui__state base-amap-ui__state--error">{{ errorMessage }}</span>
    <slot :amap-ui="amapUiRef" />
  </div>
</template>

<script setup lang="ts">
import { markRaw, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { loadAmapUi } from '../BaseAmap/amapLoader'

const props = withDefaults(defineProps<{
  /** 已由 BaseAmap 创建的地图实例。 */
  map?: any
  /** 首次加载的 AMapUI 模块列表。 */
  modules?: string[]
  /** 卸载时是否自动销毁已登记实例。 */
  autoDestroy?: boolean
}>(), {
  map: null,
  modules: () => [],
  autoDestroy: true,
})

const emit = defineEmits<{
  /** AMapUI SDK 就绪事件。 */
  (event: 'ready', value: { amapUi: any }): void
  /** AMapUI SDK 或模块加载失败事件。 */
  (event: 'error', value: Error): void
  /** 单个模块加载完成事件。 */
  (event: 'module-ready', value: { name: string; module: any }): void
}>()

const amapUiRef = ref<any>(null)
const instanceRefs = ref<Array<{ instance: any; cleanup?: () => void | Promise<void> }>>([])
const moduleRefs = ref<Record<string, any>>({})
const loading = ref(false)
const errorMessage = ref('')
let initializationId = 0

/** 获取已经初始化的 AMapUI 实例。 */
function getAMapUI(): any {
  if (!amapUiRef.value) throw new Error('AMapUI 尚未初始化')
  return amapUiRef.value
}

/** 加载指定名称的 AMapUI 模块并转成 Promise。 */
function loadModule(name: string): Promise<any> {
  const cached = moduleRefs.value[name]
  if (cached) return Promise.resolve(cached)
  const amapUi = getAMapUI()
  const loader = amapUi.loadUI || amapUi.load
  if (typeof loader !== 'function') return Promise.reject(new Error('当前 AMapUI 不支持模块加载'))
  return new Promise((resolve, reject) => {
    let settled = false
    const done = (module: any) => {
      if (settled) return
      settled = true
      if (!module) {
        reject(new Error(`AMapUI 模块 ${name} 加载失败`))
        return
      }
      moduleRefs.value = { ...moduleRefs.value, [name]: markRaw(module) }
      emit('module-ready', { name, module })
      resolve(module)
    }
    try {
      loader.call(amapUi, [name], done)
    } catch (error) {
      reject(error instanceof Error ? error : new Error(`AMapUI 模块 ${name} 加载失败`))
    }
  })
}

/** 创建 AMapUI 模块实例并登记到组件清理队列。 */
async function create(name: string, typeOrOptions?: string | Record<string, any>, maybeOptions: Record<string, any> = {}): Promise<any> {
  const module = await loadModule(name)
  const type = typeof typeOrOptions === 'string' ? typeOrOptions : ''
  const options = typeof typeOrOptions === 'string' ? maybeOptions : (typeOrOptions || {})
  const Constructor = typeof module === 'function' ? module : module[type] || module.default
  if (typeof Constructor !== 'function') throw new Error(`AMapUI 模块 ${name} 没有可用构造器`)
  const instance = markRaw(new Constructor({ map: props.map, ...options }))
  registerInstance(instance)
  return instance
}

/** 登记 AMapUI 实例和自定义清理函数。 */
function registerInstance(instance: any, cleanup?: () => void | Promise<void>): any {
  if (!instanceRefs.value.some((item) => item.instance === instance)) instanceRefs.value.push({ instance, cleanup })
  return instance
}

/** 移除并清理指定 AMapUI 实例。 */
async function removeInstance(instance: any): Promise<void> {
  const record = instanceRefs.value.find((item) => item.instance === instance)
  if (!record) return
  await record.cleanup?.()
  record.instance.stop?.()
  record.instance.destroy?.()
  instanceRefs.value = instanceRefs.value.filter((item) => item.instance !== instance)
}

/** 清理全部 AMapUI 实例和巡航对象。 */
async function clearInstances(): Promise<void> {
  const records = instanceRefs.value.slice()
  for (const record of records) await removeInstance(record.instance)
}

/** 调用 AMapUI 全局对象或实例上的任意原生方法。 */
function call(target: any, method: string, ...args: any[]): any {
  const receiver = typeof target === 'string' ? getAMapUI() : target
  const methodName = typeof target === 'string' ? target : method
  const methodArgs = typeof target === 'string' ? [method, ...args] : args
  if (typeof receiver?.[methodName] !== 'function') throw new Error(`AMapUI 方法 ${methodName} 不存在`)
  return receiver[methodName](...methodArgs)
}

/** 初始化 AMapUI SDK 并预加载配置中的模块。 */
async function initialize(): Promise<void> {
  if (!props.map || amapUiRef.value) return
  const taskId = ++initializationId
  loading.value = true
  errorMessage.value = ''
  try {
    const amapUi = await loadAmapUi()
    if (taskId !== initializationId || !props.map) return
    amapUiRef.value = markRaw(amapUi)
    emit('ready', { amapUi })
    for (const moduleName of props.modules) {
      if (taskId !== initializationId) return
      await loadModule(moduleName)
    }
  } catch (error) {
    if (taskId !== initializationId) return
    errorMessage.value = error instanceof Error ? error.message : 'AMapUI 初始化失败'
    emit('error', error instanceof Error ? error : new Error(errorMessage.value))
  } finally {
    if (taskId === initializationId) loading.value = false
  }
}

/** 销毁 AMapUI 实例和模块状态。 */
async function destroy(): Promise<void> {
  initializationId += 1
  await clearInstances()
  moduleRefs.value = {}
  amapUiRef.value = null
}

watch(() => props.map, initialize)
onMounted(initialize)
onBeforeUnmount(() => {
  if (props.autoDestroy) void destroy()
})

defineExpose({
  getAMapUI,
  loadModule,
  create,
  registerInstance,
  removeInstance,
  clearInstances,
  call,
  destroy,
})
</script>

<style lang="scss" scoped>
.base-amap-ui {
  display: contents;
}

.base-amap-ui__state {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 4;
  max-width: min(320px, calc(100% - 24px));
  padding: 8px 12px;
  color: #475467;
  background: #ffffff;
  border: 1px solid #d0d5dd;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgb(16 24 40 / 10%);
  box-sizing: border-box;
}

.base-amap-ui__state--error {
  color: #b42318;
  border-color: #fecdca;
}
</style>
