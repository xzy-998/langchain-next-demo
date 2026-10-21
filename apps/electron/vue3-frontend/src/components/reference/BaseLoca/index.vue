<template>
  <div class="base-loca" aria-live="polite">
    <span v-if="loading" class="base-loca__state">Loca 加载中</span>
    <span v-else-if="errorMessage" class="base-loca__state base-loca__state--error">{{ errorMessage }}</span>
    <slot :loca="locaRef" :container="containerRef" />
  </div>
</template>

<script setup lang="ts">
import { markRaw, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { loadLoca } from '../BaseAmap/amapLoader'

const props = withDefaults(defineProps<{
  /** 已由 BaseAmap 创建的地图实例。 */
  map?: any
  /** Loca 容器初始化配置。 */
  options?: Record<string, any>
  /** 卸载时是否自动销毁 Loca 容器。 */
  autoDestroy?: boolean
}>(), {
  map: null,
  options: () => ({}),
  autoDestroy: true,
})

const emit = defineEmits<{
  /** Loca 容器准备完成事件。 */
  (event: 'ready', value: { loca: any; container: any }): void
  /** Loca SDK 或 WebGL 初始化失败事件。 */
  (event: 'error', value: Error): void
  /** 图层点击事件。 */
  (event: 'layer-click', value: any): void
  /** 图层悬停事件。 */
  (event: 'layer-mousemove', value: any): void
}>()

const locaRef = ref<any>(null)
const containerRef = ref<any>(null)
const sourceRefs = ref<any[]>([])
const layerRefs = ref<any[]>([])
const eventRefs = ref<Array<{ target: any; name: string; handler: (event: any) => void }>>([])
const loading = ref(false)
const errorMessage = ref('')
let initializationId = 0

/** 获取已经初始化的 Loca 容器。 */
function getLoca(): any {
  if (!locaRef.value) throw new Error('Loca 尚未初始化')
  return locaRef.value
}

/** 获取 Loca 容器实例。 */
function getContainer(): any {
  if (!containerRef.value) throw new Error('Loca 容器尚未初始化')
  return containerRef.value
}

/** 创建并登记 Loca 数据源。 */
function createSource(type = 'GeoJSONSource', options: Record<string, any> = {}): any {
  const loca = getLoca()
  const Constructor = loca[type]
  if (typeof Constructor !== 'function') throw new Error(`Loca 数据源 ${type} 不存在`)
  const source = markRaw(new Constructor(options))
  sourceRefs.value.push(source)
  return source
}

/** 创建并登记 Loca 可视化图层。 */
function createLayer(type = 'PointLayer', options: Record<string, any> = {}): any {
  const loca = getLoca()
  const Constructor = loca[type]
  if (typeof Constructor !== 'function') throw new Error(`Loca 图层 ${type} 不存在`)
  const layer = markRaw(new Constructor(options))
  layerRefs.value.push(layer)
  return layer
}

/** 将数据源绑定到指定图层。 */
function setSource(layer: any, source: any): void {
  if (typeof layer?.setSource !== 'function') throw new Error('当前 Loca 图层不支持 setSource')
  layer.setSource(source)
}

/** 设置图层样式对象。 */
function setStyle(layer: any, style: Record<string, any>): void {
  if (typeof layer?.setStyle !== 'function') throw new Error('当前 Loca 图层不支持 setStyle')
  layer.setStyle(style)
}

/** 添加图层到 Loca 容器。 */
function addLayer(layer: any): any {
  getContainer().add(layer)
  if (!layerRefs.value.includes(layer)) layerRefs.value.push(layer)
  return layer
}

/** 从 Loca 容器移除指定图层。 */
function removeLayer(layer: any): void {
  getContainer().remove(layer)
  layerRefs.value = layerRefs.value.filter((item) => item !== layer)
}

/** 清空当前组件创建的全部图层。 */
function clearLayers(): void {
  const container = getContainer()
  layerRefs.value.slice().forEach((layer) => {
    try { container.remove(layer) } catch { /* 容器已经失效时忽略清理异常 */ }
  })
  layerRefs.value = []
}

/** 配置 Loca 环境光、平行光或点光源。 */
function setLight(type: 'ambLight' | 'dirLight' | 'pointLight', options: Record<string, any>): any {
  const loca = getLoca()
  const container = getContainer()
  const constructorName = type === 'ambLight' ? 'AmbientLight' : type === 'dirLight' ? 'DirectionalLight' : 'PointLight'
  const Constructor = loca[constructorName]
  if (typeof Constructor !== 'function') throw new Error(`Loca 光源 ${constructorName} 不存在`)
  const light = markRaw(new Constructor(options))
  container[type] = light
  return light
}

/** 启动 Loca 动画循环。 */
function startAnimation(): void {
  getContainer().animate?.start?.()
}

/** 暂停 Loca 动画循环。 */
function pauseAnimation(): void {
  getContainer().animate?.pause?.()
}

/** 停止 Loca 动画循环并回收动画状态。 */
function stopAnimation(): void {
  getContainer().animate?.stop?.()
}

/** 监听 Loca 容器或图层事件。 */
function on(target: any, eventName: string, handler: (event: any) => void): void {
  const eventTarget = target || getContainer()
  eventTarget.on?.(eventName, handler)
  eventRefs.value.push({ target: eventTarget, name: eventName, handler })
}

/** 调用 Loca 容器上的任意原生方法。 */
function call(method: string, ...args: any[]): any {
  const container = getContainer()
  if (typeof container[method] !== 'function') throw new Error(`Loca 方法 ${method} 不存在`)
  return container[method](...args)
}

/** 按构造器名称创建未单独封装的 Loca 实例。 */
function create(type: string, options: Record<string, any> = {}): any {
  const loca = getLoca()
  const Constructor = loca[type]
  if (typeof Constructor !== 'function') throw new Error(`Loca 构造器 ${type} 不存在`)
  return markRaw(new Constructor(options))
}

/** 移除事件、图层、数据源并销毁 Loca 容器。 */
function destroy(): void {
  eventRefs.value.forEach(({ target, name, handler }) => target.off?.(name, handler))
  eventRefs.value = []
  if (!locaRef.value) return
  try { stopAnimation() } catch { /* 容器已经失效时忽略 */ }
  clearLayers()
  sourceRefs.value = []
  containerRef.value?.destroy?.()
  locaRef.value = null
  containerRef.value = null
}

/** 初始化 Loca SDK、容器和基础事件。 */
async function initialize(): Promise<void> {
  if (!props.map || locaRef.value) return
  const taskId = ++initializationId
  loading.value = true
  errorMessage.value = ''
  try {
    if (!document.createElement('canvas').getContext('webgl')) throw new Error('当前浏览器不支持 WebGL，无法使用 Loca 可视化')
    const loca = await loadLoca()
    if (taskId !== initializationId || !props.map) return
    const container = markRaw(new loca.Container({ map: props.map, ...props.options }))
    locaRef.value = loca
    containerRef.value = container
    on(container, 'click', (event) => emit('layer-click', event))
    on(container, 'mousemove', (event) => emit('layer-mousemove', event))
    emit('ready', { loca, container })
  } catch (error) {
    if (taskId !== initializationId) return
    errorMessage.value = error instanceof Error ? error.message : 'Loca 初始化失败'
    emit('error', error instanceof Error ? error : new Error(errorMessage.value))
  } finally {
    if (taskId === initializationId) loading.value = false
  }
}

/** 清理组件资源并根据配置销毁容器。 */
function cleanup(): void {
  initializationId += 1
  if (props.autoDestroy) destroy()
}

watch(() => props.map, initialize)
onMounted(initialize)
onBeforeUnmount(cleanup)

defineExpose({
  getLoca,
  getContainer,
  createSource,
  createLayer,
  setSource,
  setStyle,
  addLayer,
  removeLayer,
  clearLayers,
  setLight,
  startAnimation,
  pauseAnimation,
  stopAnimation,
  on,
  call,
  create,
  destroy,
})
</script>

<style lang="scss" scoped>
.base-loca {
  display: contents;
}

.base-loca__state {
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

.base-loca__state--error {
  color: #b42318;
  border-color: #fecdca;
}
</style>
