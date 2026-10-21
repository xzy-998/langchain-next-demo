<template>
  <div class="base-amap" :style="{ height: heightStyle }">
    <div ref="containerRef" class="base-amap__container"></div>
    <div v-if="loading" class="base-amap__state">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>地图加载中</span>
    </div>
    <div v-else-if="errorMessage" class="base-amap__state base-amap__state--error">
      <el-icon><WarningFilled /></el-icon>
      <span>{{ errorMessage }}</span>
      <el-button type="primary" plain @click="retryLoad">重新加载</el-button>
    </div>
    <div class="base-amap__overlay">
      <slot :map="mapRef" :amap="amapApiRef"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, markRaw, nextTick, onActivated, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Loading, WarningFilled } from '@element-plus/icons-vue'
import { loadAmap } from './amapLoader'
import { isUsableMapSize } from './mapUtils.js'

type amapPosition = [number, number]
/** 地图视图模式：2D 表示平面地图，3D 表示可调整俯仰角的立体地图。 */
type amapViewMode = '2D' | '3D'
/** 控件类型：比例尺、工具条、3D 控制条、地图类型切换和鹰眼。 */
type amapControlType = 'scale' | 'toolbar' | 'controlbar' | 'maptype' | 'hawkeye'
/** 路线类型：驾车、步行、骑行和公交。 */
type amapRouteType = 'driving' | 'walking' | 'riding' | 'transfer'
interface amapInitialView {
  center?: amapPosition
  zoom?: number
  mapStyle?: string
  pitch?: number
  rotation?: number
  features?: string[]
  status?: Record<string, any>
}
interface amapOverlayRecord {
  type: string
  options: Record<string, any>
  position?: amapPosition
  instance: any
}
interface amapControlRecord {
  type: amapControlType
  options: Record<string, any>
  instance: any
}
interface amapRouteRecord {
  type: amapRouteType
  start: amapPosition
  end: amapPosition
  options: Record<string, any>
  renderOnMap: boolean
}
interface amapMapState {
  initialView: amapInitialView
  overlays: Array<Omit<amapOverlayRecord, 'instance'>>
  controls: Array<Omit<amapControlRecord, 'instance'>>
  layers: any[]
  traffic: { visible: boolean; options: Record<string, any> } | null
  route: amapRouteRecord | null
}

const props = withDefaults(defineProps<{
  center?: amapPosition
  zoom?: number
  height?: number | string
  viewMode?: amapViewMode
  mapStyle?: string
  pitch?: number
  rotation?: number
  features?: string[]
  plugins?: string[]
  amapKey?: string
  securityCode?: string
  options?: Record<string, any>
}>(), {
  center: () => [116.397428, 39.90923],
  zoom: 12,
  height: 520,
  viewMode: '2D',
  pitch: 0,
  rotation: 0,
  features: () => ['bg', 'point', 'road', 'building'],
  plugins: () => [],
  options: () => ({}),
})

const emit = defineEmits<{
  (event: 'ready', value: { map: any; amap: any }): void
  (event: 'error', value: Error): void
  (event: 'click', value: any): void
  (event: 'moveend', value: any): void
  (event: 'zoomend', value: any): void
}>()

const containerRef = ref<HTMLElement>()
const mapRef = ref<any>(null)
const amapApiRef = ref<any>(null)
const loading = ref(true)
const errorMessage = ref('')
const overlaysRef = ref<any[]>([])
const overlayRecordsRef = ref<amapOverlayRecord[]>([])
const controlsRef = ref<any[]>([])
const controlRecordsRef = ref<amapControlRecord[]>([])
const layersRef = ref<any[]>([])
const trafficLayerRef = ref<any>(null)
const trafficConfigRef = ref<{ visible: boolean; options: Record<string, any> } | null>(null)
const routeServiceRef = ref<any>(null)
const routeRecordRef = ref<amapRouteRecord | null>(null)
const viewModeRef = ref<amapViewMode>(props.viewMode)
const mapEventHandlersRef = ref<Array<{ name: string; handler: (event: any) => void }>>([])
let resizeObserver: ResizeObserver | null = null
let initializationId = 0
let viewSwitchId = 0
let routeTaskId = 0

/** 将数字高度转换成像素值，同时保留外部传入的 CSS 尺寸。 */
const heightStyle = computed(() => typeof props.height === 'number' ? `${props.height}px` : props.height)

/** 获取已经初始化的地图实例，未就绪时抛出明确错误。 */
function getMap(): any {
  if (!mapRef.value) throw new Error('高德地图尚未初始化')
  return mapRef.value
}

/** 获取高德地图原生 API，未就绪时抛出明确错误。 */
function getAMap(): any {
  if (!amapApiRef.value) throw new Error('高德地图 SDK 尚未加载')
  return amapApiRef.value
}

/** 调用地图实例上的任意原生方法，用于透传未单独封装的能力。 */
function call(method: string, ...args: any[]): any {
  const map = getMap()
  if (typeof map[method] !== 'function') throw new Error(`地图方法 ${method} 不存在`)
  return map[method](...args)
}

/** 按需加载一个或多个高德插件。 */
function loadPlugin(plugins: string | string[]): Promise<void> {
  const names = Array.isArray(plugins) ? plugins : [plugins]
  return new Promise((resolve, reject) => {
    let settled = false
    const timer = window.setTimeout(() => {
      if (settled) return
      settled = true
      reject(new Error(`高德地图插件加载超时：${names.join('、')}`))
    }, 15000)
    const finish = (error?: unknown) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      if (error instanceof Error) {
        reject(error)
        return
      }
      resolve()
    }
    try {
      getAMap().plugin(names, finish)
    } catch (error) {
      finish(error)
    }
  })
}

/** 设置地图中心点。 */
function setCenter(center: amapPosition, immediately = false, duration?: number): void {
  getMap().setCenter(center, immediately, duration)
}

/** 获取地图当前中心点。 */
function getCenter(): any {
  return getMap().getCenter()
}

/** 设置地图缩放级别。 */
function setZoom(zoom: number, immediately = false, duration?: number): void {
  getMap().setZoom(zoom, immediately, duration)
}

/** 获取地图当前缩放级别。 */
function getZoom(): number {
  return getMap().getZoom()
}

/** 同时设置地图缩放级别和中心点。 */
function setZoomAndCenter(zoom: number, center: amapPosition, immediately = false, duration?: number): void {
  getMap().setZoomAndCenter(zoom, center, immediately, duration)
}

/** 设置地图显示边界。 */
function setBounds(bounds: any, immediately = false, avoid?: number[]): void {
  getMap().setBounds(bounds, immediately, avoid)
}

/** 获取地图当前显示边界。 */
function getBounds(): any {
  return getMap().getBounds()
}

/** 自动调整视野以完整展示指定覆盖物。 */
function setFitView(overlays?: any[]): void {
  getMap().setFitView(overlays)
}

/** 平移地图中心到指定坐标。 */
function panTo(center: amapPosition, duration?: number): void {
  getMap().panTo(center, duration)
}

/** 按像素距离平移地图。 */
function panBy(x: number, y: number, duration?: number): void {
  getMap().panBy(x, y, duration)
}

/** 设置地图主题样式。 */
function setMapStyle(style: string): void {
  getMap().setMapStyle(style)
}

/** 设置地图显示要素。 */
function setFeatures(features: string[]): void {
  getMap().setFeatures(features)
}

/** 记录切换视图模式前由组件管理的地图状态。 */
function captureMapState(): amapMapState {
  const map = getMap()
  const center = map.getCenter()
  return {
    initialView: {
      center: [center.lng, center.lat],
      zoom: map.getZoom(),
      mapStyle: map.getMapStyle?.() || props.mapStyle,
      pitch: map.getPitch?.() ?? props.pitch,
      rotation: map.getRotation?.() ?? props.rotation,
      features: map.getFeatures(),
      status: map.getStatus(),
    },
    overlays: overlayRecordsRef.value.map((item) => ({
      type: item.type,
      options: item.options,
      position: item.position,
    })),
    controls: controlRecordsRef.value.map((item) => ({ type: item.type, options: item.options })),
    layers: [...layersRef.value],
    traffic: trafficConfigRef.value ? { ...trafficConfigRef.value } : null,
    route: routeRecordRef.value ? { ...routeRecordRef.value } : null,
  }
}

/** 在新地图实例上恢复组件管理的覆盖物、控件、图层和路线。 */
async function restoreMapState(state: amapMapState, switchId: number): Promise<void> {
  if (switchId !== viewSwitchId) return
  state.layers.forEach(addLayer)
  state.overlays.forEach((item) => {
    if (item.type === 'InfoWindow' && item.position) {
      openInfoWindow(item.options, item.position)
      return
    }
    createOverlay(item.type, item.options)
  })
  for (const item of state.controls) {
    const constructorName = getControlName(item.type)
    await loadPlugin(`AMap.${constructorName}`)
    if (switchId !== viewSwitchId) return
    createControl(item.type, item.options)
  }
  if (switchId !== viewSwitchId) return
  if (state.traffic) setTraffic(state.traffic.visible, state.traffic.options)
  if (switchId !== viewSwitchId) return
  if (state.route) {
    const routeOptions = state.route.renderOnMap
      ? { ...state.route.options, map: getMap() }
      : state.route.options
    await planRoute(state.route.type, state.route.start, state.route.end, routeOptions)
  }
}

/** 重建地图实例以切换 2D 或 3D 视图模式。 */
async function setViewMode(viewMode: amapViewMode): Promise<void> {
  if (viewModeRef.value === viewMode && mapRef.value) return
  const state = mapRef.value ? captureMapState() : null
  viewModeRef.value = viewMode
  destroyMap()
  const switchId = viewSwitchId
  try {
    await initializeMap(state?.initialView || {}, !state, false)
    if (switchId !== viewSwitchId) return
    if (!mapRef.value) throw new Error(errorMessage.value || '地图视图模式切换失败')
    if (state) await restoreMapState(state, switchId)
  } finally {
    if (switchId === viewSwitchId) loading.value = false
  }
}

/** 设置 3D 地图俯仰角。 */
function setPitch(pitch: number, immediately = false, duration?: number): void {
  getMap().setPitch(pitch, immediately, duration)
}

/** 设置地图旋转角。 */
function setRotation(rotation: number, immediately = false, duration?: number): void {
  getMap().setRotation(rotation, immediately, duration)
}

/** 设置地图可交互状态，例如拖拽、缩放和双击缩放。 */
function setStatus(status: Record<string, boolean | string>): void {
  getMap().setStatus(status)
}

/** 订阅任意高德地图原生事件。 */
function on(eventName: string, handler: (event: any) => void): void {
  getMap().on(eventName, handler)
}

/** 取消订阅任意高德地图原生事件。 */
function off(eventName: string, handler: (event: any) => void): void {
  getMap().off(eventName, handler)
}

/** 订阅一次性原生事件，并返回主动取消监听的方法。 */
function once(eventName: string, handler: (event: any) => void): () => void {
  const onceHandler = (event: any) => {
    off(eventName, onceHandler)
    handler(event)
  }
  on(eventName, onceHandler)
  return () => off(eventName, onceHandler)
}

/** 按高德构造器名称创建任意原生实例，覆盖未单独封装的 API。 */
function create(type: string, options: Record<string, any> = {}): any {
  const amapApi = getAMap()
  const Constructor = amapApi[type]
  if (typeof Constructor !== 'function') throw new Error(`高德构造器 ${type} 不存在`)
  return markRaw(new Constructor(options))
}

/** 创建并登记任意地图图层，便于切换视图和卸载时恢复或清理。 */
function createLayer(type: string, options: Record<string, any> = {}): any {
  const layer = create(type, options)
  return addLayer(layer)
}

/** 添加外部创建的覆盖物并纳入组件清理队列。 */
function addOverlay(overlay: any, type = 'Overlay', options: Record<string, any> = {}): any {
  const map = getMap()
  map.add(overlay)
  overlaysRef.value.push(overlay)
  overlayRecordsRef.value.push({ type, options: markRaw({ ...options }), instance: overlay })
  return overlay
}

/** 创建覆盖物并记录实例，便于后续统一清理。 */
function createOverlay(type: string, options: Record<string, any>): any {
  const amapApi = getAMap()
  if (typeof amapApi[type] !== 'function') throw new Error(`覆盖物 ${type} 不存在`)
  const overlay = markRaw(new amapApi[type](options))
  getMap().add(overlay)
  overlaysRef.value.push(overlay)
  overlayRecordsRef.value.push({ type, options: markRaw({ ...options }), instance: overlay })
  return overlay
}

/** 添加点标记。 */
function addMarker(options: Record<string, any>): any {
  return createOverlay('Marker', options)
}

/** 添加文字标记。 */
function addText(options: Record<string, any>): any {
  return createOverlay('Text', options)
}

/** 添加折线。 */
function addPolyline(options: Record<string, any>): any {
  return createOverlay('Polyline', options)
}

/** 添加多边形。 */
function addPolygon(options: Record<string, any>): any {
  return createOverlay('Polygon', options)
}

/** 添加圆形。 */
function addCircle(options: Record<string, any>): any {
  return createOverlay('Circle', options)
}

/** 添加矩形。 */
function addRectangle(options: Record<string, any>): any {
  return createOverlay('Rectangle', options)
}

/** 打开信息窗体并返回原生实例。 */
function openInfoWindow(options: Record<string, any>, position: amapPosition): any {
  const infoWindow = markRaw(new (getAMap().InfoWindow)(options))
  infoWindow.open(getMap(), position)
  overlaysRef.value.push(infoWindow)
  overlayRecordsRef.value.push({ type: 'InfoWindow', options: markRaw({ ...options }), position, instance: infoWindow })
  return infoWindow
}

/** 删除一个由组件或外部创建的覆盖物。 */
function removeOverlay(overlay: any): void {
  overlay?.close?.()
  getMap().remove(overlay)
  overlaysRef.value = overlaysRef.value.filter((item) => item !== overlay)
  overlayRecordsRef.value = overlayRecordsRef.value.filter((item) => item.instance !== overlay)
}

/** 清空由组件方法创建的全部覆盖物。 */
function clearOverlays(): void {
  clearRoute()
  getMap().clearInfoWindow()
  if (overlaysRef.value.length) getMap().remove(overlaysRef.value)
  overlaysRef.value = []
  overlayRecordsRef.value = []
}

/** 清空地图上的全部覆盖物，并同步清理组件记录。 */
function clearMap(): void {
  clearRoute()
  getMap().clearInfoWindow()
  getMap().clearMap()
  overlaysRef.value = []
  overlayRecordsRef.value = []
}

/** 添加任意地图图层并返回原生图层实例。 */
function addLayer(layer: any): any {
  const currentLayer = markRaw(layer)
  getMap().add(currentLayer)
  layersRef.value.push(currentLayer)
  return currentLayer
}

/** 删除任意地图图层。 */
function removeLayer(layer: any): void {
  getMap().remove(layer)
  layersRef.value = layersRef.value.filter((item) => item !== layer)
}

/** 获取控件类型对应的高德构造器名称。 */
function getControlName(type: amapControlType): string {
  const controlNames = {
    scale: 'Scale',
    toolbar: 'ToolBar',
    controlbar: 'ControlBar',
    maptype: 'MapType',
    hawkeye: 'HawkEye',
  }
  return controlNames[type]
}

/** 使用已经加载的插件创建并添加地图控件。 */
function createControl(type: amapControlType, options: Record<string, any> = {}): any {
  const constructorName = getControlName(type)
  const control = markRaw(new (getAMap()[constructorName])(options))
  getMap().addControl(control)
  controlsRef.value.push(control)
  controlRecordsRef.value.push({ type, options: markRaw({ ...options }), instance: control })
  return control
}

/** 根据控件类型加载并添加地图控件。 */
async function addControl(type: amapControlType, options: Record<string, any> = {}): Promise<any> {
  const constructorName = getControlName(type)
  await loadPlugin(`AMap.${constructorName}`)
  return createControl(type, options)
}

/** 移除指定地图控件。 */
function removeControl(control: any): void {
  getMap().removeControl(control)
  controlsRef.value = controlsRef.value.filter((item) => item !== control)
  controlRecordsRef.value = controlRecordsRef.value.filter((item) => item.instance !== control)
}

/** 显示或隐藏实时交通图层。 */
function setTraffic(visible: boolean, options: Record<string, any> = {}): any {
  trafficConfigRef.value = { visible, options: { ...options } }
  if (!trafficLayerRef.value) {
    trafficLayerRef.value = markRaw(new (getAMap().TileLayer.Traffic)(options))
    getMap().add(trafficLayerRef.value)
  }
  visible ? trafficLayerRef.value.show() : trafficLayerRef.value.hide()
  return trafficLayerRef.value
}

/** 执行回调式高德服务，并将结果转换成 Promise。 */
function runService(
  plugin: string,
  constructorName: string,
  method: string,
  args: any[],
  options: Record<string, any> = {},
): Promise<any> {
  return loadPlugin(plugin).then(() => new Promise((resolve, reject) => {
    const service = new (getAMap()[constructorName])(options)
    service[method](...args, (status: string, result: any) => {
      if (status === 'complete' || status === 'success') {
        resolve(result)
        return
      }
      reject(new Error(result?.info || `${constructorName} 服务调用失败`))
    })
  }))
}

/** 清理当前路线服务实例，但不改变最新路线任务编号。 */
function resetRouteService(): void {
  routeServiceRef.value?.clear?.()
  routeServiceRef.value = null
}

/** 创建路线任务被新请求替代时使用的取消错误。 */
function createRouteCancelledError(): Error {
  const error = new Error('路线规划请求已被新的请求替代')
  error.name = 'AbortError'
  return error
}

/** 清除当前路线规划实例、绘制结果和待处理任务。 */
function clearRoute(): void {
  routeTaskId += 1
  resetRouteService()
  routeRecordRef.value = null
}

/** 获取浏览器当前位置。 */
function locate(options: Record<string, any> = {}): Promise<any> {
  return runService('AMap.Geolocation', 'Geolocation', 'getCurrentPosition', [], options)
}

/** 按关键词搜索地点。 */
function searchPlace(keyword: string, options: Record<string, any> = {}): Promise<any> {
  return runService('AMap.PlaceSearch', 'PlaceSearch', 'search', [keyword], options)
}

/** 获取关键词输入提示。 */
function autoComplete(keyword: string, options: Record<string, any> = {}): Promise<any> {
  return runService('AMap.AutoComplete', 'AutoComplete', 'search', [keyword], options)
}

/** 将地址转换成经纬度。 */
function geocode(address: string, options: Record<string, any> = {}): Promise<any> {
  return runService('AMap.Geocoder', 'Geocoder', 'getLocation', [address], options)
}

/** 将经纬度转换成地址。 */
function regeocode(position: amapPosition, options: Record<string, any> = {}): Promise<any> {
  return runService('AMap.Geocoder', 'Geocoder', 'getAddress', [position], options)
}

/** 根据路线类型规划驾车、步行、骑行或公交路线。 */
function planRoute(
  type: amapRouteType,
  start: amapPosition,
  end: amapPosition,
  options: Record<string, any> = {},
): Promise<any> {
  const routeConfig = {
    driving: { plugin: 'AMap.Driving', constructorName: 'Driving' },
    walking: { plugin: 'AMap.Walking', constructorName: 'Walking' },
    riding: { plugin: 'AMap.Riding', constructorName: 'Riding' },
    transfer: { plugin: 'AMap.Transfer', constructorName: 'Transfer' },
  }
  const config = routeConfig[type]
  const taskId = ++routeTaskId
  const { map: routeMap, ...routeOptions } = options
  const renderOnMap = Boolean(routeMap)
  const serviceOptions = {
    ...(type === 'transfer' ? { city: '北京市' } : {}),
    ...routeOptions,
    ...(renderOnMap ? { map: getMap() } : {}),
  }
  resetRouteService()
  routeRecordRef.value = { type, start, end, options: routeOptions, renderOnMap }
  return loadPlugin(config.plugin).then(() => {
    if (taskId !== routeTaskId) throw createRouteCancelledError()
    return new Promise((resolve, reject) => {
      const service = markRaw(new (getAMap()[config.constructorName])(serviceOptions))
      routeServiceRef.value = service
      service.search(start, end, (status: string, result: any) => {
        if (taskId !== routeTaskId) {
          reject(createRouteCancelledError())
          return
        }
        if (status === 'complete' || status === 'success') {
          resolve(result)
          return
        }
        reject(new Error(result?.info || `${config.constructorName} 路线规划失败`))
      })
    })
  }).catch((error) => {
    if (taskId === routeTaskId && error?.name !== 'AbortError') routeRecordRef.value = null
    throw error
  })
}

/** 向外转发组件内置的地图点击事件。 */
function handleMapClick(event: any): void {
  emit('click', event)
}

/** 向外转发地图移动结束事件。 */
function handleMapMoveEnd(event: any): void {
  emit('moveend', event)
}

/** 向外转发地图缩放结束事件。 */
function handleMapZoomEnd(event: any): void {
  emit('zoomend', event)
}

/** 绑定组件内置的地图事件转发。 */
function bindMapEvents(): void {
  const handlers = [
    { name: 'click', handler: handleMapClick },
    { name: 'moveend', handler: handleMapMoveEnd },
    { name: 'zoomend', handler: handleMapZoomEnd },
  ]
  handlers.forEach((item) => getMap().on(item.name, item.handler))
  mapEventHandlersRef.value = handlers
}

/** 解绑组件内置的地图事件转发。 */
function unbindMapEvents(): void {
  if (!mapRef.value) return
  mapEventHandlersRef.value.forEach((item) => mapRef.value.off(item.name, item.handler))
  mapEventHandlersRef.value = []
}

/** 让地图画布尺寸与外部容器保持同步。 */
function resizeMap(): void {
  const rect = containerRef.value?.getBoundingClientRect()
  if (!rect || !isUsableMapSize(rect.width, rect.height)) return
  mapRef.value?.resize()
}

/** 初始化 SDK、地图实例及尺寸监听。 */
async function initializeMap(
  initialView: amapInitialView = {},
  notifyReady = true,
  finishLoading = true,
): Promise<void> {
  const requestId = ++initializationId
  loading.value = true
  errorMessage.value = ''
  try {
    await nextTick()
    const amapApi = await loadAmap({
      key: props.amapKey,
      securityCode: props.securityCode,
      plugins: props.plugins,
    })
    if (requestId !== initializationId || !containerRef.value) return
    amapApiRef.value = markRaw(amapApi)
    mapRef.value = markRaw(new amapApi.Map(containerRef.value, {
      ...props.options,
      ...initialView.status,
      center: initialView.center || props.center,
      zoom: initialView.zoom ?? props.zoom,
      viewMode: viewModeRef.value,
      pitch: initialView.pitch ?? props.pitch,
      rotation: initialView.rotation ?? props.rotation,
      features: initialView.features || props.features,
      mapStyle: initialView.mapStyle || props.mapStyle || undefined,
    }))
    bindMapEvents()
    resizeObserver = new ResizeObserver(resizeMap)
    resizeObserver.observe(containerRef.value)
    if (notifyReady) emit('ready', { map: mapRef.value, amap: amapApiRef.value })
  } catch (error) {
    if (requestId !== initializationId) return
    const currentError = error instanceof Error ? error : new Error('高德地图初始化失败')
    errorMessage.value = currentError.message
    emit('error', currentError)
  } finally {
    if (requestId === initializationId && finishLoading) loading.value = false
  }
}

/** 销毁地图及组件创建的资源。 */
function destroyMap(): void {
  initializationId += 1
  viewSwitchId += 1
  resizeObserver?.disconnect()
  resizeObserver = null
  clearRoute()
  unbindMapEvents()
  if (mapRef.value) {
    controlsRef.value.forEach((control) => mapRef.value.removeControl(control))
    mapRef.value.destroy()
  }
  mapRef.value = null
  amapApiRef.value = null
  overlaysRef.value = []
  overlayRecordsRef.value = []
  controlsRef.value = []
  controlRecordsRef.value = []
  layersRef.value = []
  trafficLayerRef.value = null
  trafficConfigRef.value = null
}

/** 销毁旧实例后重新加载地图。 */
function retryLoad(): void {
  destroyMap()
  initializeMap()
}

/** 同步外部视图模式属性，并忽略已被新切换任务替代的请求。 */
function syncViewMode(value: amapViewMode): void {
  setViewMode(value).catch((error) => {
    if (error?.name !== 'AbortError') errorMessage.value = error instanceof Error ? error.message : '地图视图模式切换失败'
  })
}

watch(() => props.center, (value) => mapRef.value?.setCenter(value), { deep: true })
watch(() => props.zoom, (value) => mapRef.value?.setZoom(value))
watch(() => props.mapStyle, (value) => value && mapRef.value?.setMapStyle(value))
watch(() => props.features, (value) => mapRef.value?.setFeatures(value), { deep: true })
watch(() => props.pitch, (value) => mapRef.value?.setPitch(value))
watch(() => props.rotation, (value) => mapRef.value?.setRotation(value))
watch(() => props.viewMode, syncViewMode)

onMounted(initializeMap)
onActivated(() => void nextTick(resizeMap))
onBeforeUnmount(destroyMap)

defineExpose({
  getMap,
  getAMap,
  call,
  loadPlugin,
  setCenter,
  getCenter,
  setZoom,
  getZoom,
  setZoomAndCenter,
  setBounds,
  getBounds,
  setFitView,
  panTo,
  panBy,
  setMapStyle,
  setFeatures,
  setViewMode,
  setPitch,
  setRotation,
  setStatus,
  on,
  off,
  once,
  create,
  createLayer,
  addOverlay,
  addMarker,
  addText,
  addPolyline,
  addPolygon,
  addCircle,
  addRectangle,
  openInfoWindow,
  removeOverlay,
  clearOverlays,
  clearMap,
  addLayer,
  removeLayer,
  addControl,
  removeControl,
  setTraffic,
  locate,
  searchPlace,
  autoComplete,
  geocode,
  regeocode,
  planRoute,
  clearRoute,
  resizeMap,
  retryLoad,
})
</script>

<style lang="scss" scoped>
.base-amap {
  position: relative;
  width: 100%;
  min-width: 0;
  min-height: 320px;
  overflow: hidden;
  background: #f4f6f8;
  border: 1px solid #dfe3e8;
  border-radius: 6px;
  box-sizing: border-box;
}

.base-amap__container {
  width: 100%;
  height: 100%;
}

.base-amap__state {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 24px;
  color: #52606d;
  background: #f7f9fc;
  box-sizing: border-box;
}

.base-amap__state .el-icon {
  margin-bottom: 10px;
  font-size: 26px;
}

.base-amap__state .el-button {
  min-height: 40px;
  margin-top: 14px;
}

.base-amap__state--error {
  color: #b42318;
  text-align: center;
}

.base-amap__overlay {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1;
  pointer-events: none;
}

.base-amap__overlay :deep(*) {
  pointer-events: auto;
}

@media (max-width: 767px) {
  .base-amap {
    min-height: 360px;
  }

  .base-amap__overlay {
    top: 8px;
    left: 8px;
  }

  .base-amap__state .el-button {
    min-height: 44px;
  }
}
</style>
