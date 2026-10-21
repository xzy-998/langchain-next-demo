import type { mapMethodContext, mapMethodDefinition } from './types'

/** 高德地图方法分类名称。 */
export const amapCategoryLabels: Record<string, string> = {
  view: '地图视图',
  overlay: '覆盖物',
  control: '控件图层',
  service: '搜索服务',
  route: '路线规划',
  event: '事件监听',
  lifecycle: '生命周期',
  native: '原生透传',
}

/** 生成可以直接使用的 BaseAmap Vue 调用示例。 */
function createVueCode(description: string, body: string, values: Record<string, any>): string {
  return `<template>
  <BaseAmap ref="amapRef" height="520px" @ready="handleReady" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'

const amapRef = ref<InstanceType<typeof BaseAmap>>()

/** ${description} */
async function handleReady() {
  const params = ${JSON.stringify(values, null, 2)}
  ${body}
}
<\/script>`
}

/** 清空当前方法创建的地图覆盖物。 */
function clearOverlays(context: mapMethodContext): void {
  context.amap?.clearOverlays()
}

/** 清除当前路线规划结果。 */
function clearRoute(context: mapMethodContext): void {
  context.amap?.clearRoute()
}

/** 关闭实时交通图层。 */
function clearTraffic(context: mapMethodContext): void {
  context.amap?.setTraffic(false)
}

/** 将高德经纬度对象转换成便于展示的坐标数组。 */
function formatPosition(position: any): number[] {
  if (!position) return []
  return [position.lng, position.lat]
}

/** 将坐标数组或高德经纬度对象转换成合法坐标。 */
function normalizePosition(position: any, label: string): [number, number] {
  const longitude = Number(Array.isArray(position) ? position[0] : position?.lng)
  const latitude = Number(Array.isArray(position) ? position[1] : position?.lat)
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) throw new Error(`${label}未返回有效坐标`)
  return [longitude, latitude]
}

/** 将地图聚焦到搜索结果并添加结果标记。 */
function focusSearchPosition(context: mapMethodContext, position: any, title: string): [number, number] {
  const targetPosition = normalizePosition(position, title)
  const marker = context.amap.addMarker({ position: targetPosition, title })
  context.amap.setZoomAndCenter(16, targetPosition)
  context.registerCleanup(() => context.amap.removeOverlay(marker))
  return targetPosition
}

/** 将地点名称解析成路线规划使用的经纬度坐标。 */
async function resolveRouteName(context: mapMethodContext, name: string, city: string): Promise<[number, number]> {
  const result = await context.amap.geocode(name, { city })
  return normalizePosition(result?.geocodes?.[0]?.location, name)
}

/** 将高德地图边界转换成便于展示的西南角和东北角坐标。 */
function formatBounds(bounds: any): Record<string, number[]> {
  return {
    southWest: formatPosition(bounds?.getSouthWest?.()),
    northEast: formatPosition(bounds?.getNorthEast?.()),
  }
}

/** 创建卫星图层，供图层增删方法演示复用。 */
function createSatelliteLayer(context: mapMethodContext): any {
  const amapApi = context.amap.getAMap()
  return new amapApi.TileLayer.Satellite()
}

/** 将地图事件转换成结果区可展示的普通对象。 */
function formatMapEvent(eventName: string, event: any): Record<string, any> {
  return {
    event: eventName,
    position: formatPosition(event?.lnglat),
    firedAt: new Date().toLocaleTimeString(),
  }
}

/** 高德 JavaScript API 2.0 的配置化方法目录。 */
export const amapMethods: mapMethodDefinition[] = [
  {
    key: 'set-bounds',
    label: '设置显示边界',
    category: 'view',
    fields: [{ key: 'bounds', label: '西南角与东北角', type: 'coordinates' }],
    defaults: { bounds: [[116.32, 39.86], [116.48, 39.98]] },
    /** 将地图视野限制到传入的经纬度边界。 */
    execute(context, values) {
      const AMap = context.amap.getAMap()
      const bounds = new AMap.Bounds(values.bounds[0], values.bounds[1])
      context.amap.setBounds(bounds)
      return { bounds: values.bounds }
    },
    /** 生成边界设置调用代码。 */
    createCode(values) {
      return createVueCode('创建 Bounds 并设置地图显示边界。', `const AMap = amapRef.value?.getAMap()
  const bounds = new AMap.Bounds(params.bounds[0], params.bounds[1])
  amapRef.value?.setBounds(bounds)`, values)
    },
  },
  {
    key: 'pan-map',
    label: '平移地图',
    category: 'view',
    fields: [
      { key: 'center', label: '目标中心', type: 'coordinate', step: 0.000001 },
      { key: 'duration', label: '动画时长（毫秒）', type: 'number', min: 0, max: 5000, step: 100 },
    ],
    defaults: { center: [116.473, 39.925], duration: 500 },
    /** 平滑平移地图中心点。 */
    execute(context, values) {
      context.amap.panTo(values.center, values.duration)
      return values
    },
    /** 生成地图平移调用代码。 */
    createCode(values) {
      return createVueCode('平移地图中心到指定坐标。', 'amapRef.value?.panTo(params.center, params.duration)', values)
    },
  },
  {
    key: 'set-features',
    label: '地图显示要素',
    category: 'view',
    fields: [{ key: 'features', label: '要素数组', type: 'json' }],
    defaults: { features: ['bg', 'point', 'road', 'building'] },
    /** 设置地图背景、兴趣点、道路和建筑显示要素。 */
    execute(context, values) {
      context.amap.setFeatures(values.features)
      return values
    },
    /** 生成显示要素调用代码。 */
    createCode(values) {
      return createVueCode('设置地图显示要素数组。', 'amapRef.value?.setFeatures(params.features)', values)
    },
  },
  {
    key: 'add-text',
    label: '文字标记 Text',
    category: 'overlay',
    fields: [
      { key: 'position', label: '文字坐标', type: 'coordinate', step: 0.000001 },
      { key: 'text', label: '文字内容', type: 'text' },
      { key: 'color', label: '文字颜色', type: 'color' },
    ],
    defaults: { position: [116.397428, 39.90923], text: '天安门广场', color: '#0958a8' },
    /** 创建文字标记并应用颜色样式。 */
    execute(context, values) {
      const text = context.amap.addText({ position: values.position, text: values.text, style: { color: values.color, padding: '6px 10px', border: `1px solid ${values.color}` } })
      context.registerCleanup(() => context.amap.removeOverlay(text))
      return { type: 'Text', ...values }
    },
    clear: clearOverlays,
    /** 生成文字标记调用代码。 */
    createCode(values) {
      return createVueCode('创建带自定义颜色的文字标记。', `amapRef.value?.addText({
    position: params.position,
    text: params.text,
    style: { color: params.color, border: '1px solid ' + params.color },
  })`, values)
    },
  },
  {
    key: 'add-rectangle',
    label: '矩形 Rectangle',
    category: 'overlay',
    fields: [
      { key: 'bounds', label: '矩形边界', type: 'coordinates' },
      { key: 'strokeColor', label: '边线颜色', type: 'color' },
      { key: 'fillColor', label: '填充颜色', type: 'color' },
    ],
    defaults: { bounds: [[116.34, 39.87], [116.39, 39.9]], strokeColor: '#7c3aed', fillColor: '#ddd6fe', fillOpacity: 0.4 },
    /** 创建矩形覆盖物并根据边界调整视野。 */
    execute(context, values) {
      const AMap = context.amap.getAMap()
      const overlay = context.amap.addRectangle({ bounds: new AMap.Bounds(values.bounds[0], values.bounds[1]), strokeColor: values.strokeColor, fillColor: values.fillColor, fillOpacity: values.fillOpacity })
      context.amap.setFitView([overlay])
      context.registerCleanup(() => context.amap.removeOverlay(overlay))
      return { type: 'Rectangle', bounds: values.bounds }
    },
    clear: clearOverlays,
    /** 生成矩形覆盖物调用代码。 */
    createCode(values) {
      return createVueCode('创建矩形覆盖物。', `const AMap = amapRef.value?.getAMap()
  amapRef.value?.addRectangle({ ...params, bounds: new AMap.Bounds(params.bounds[0], params.bounds[1]) })`, values)
    },
  },
  {
    key: 'info-window',
    label: '信息窗体 InfoWindow',
    category: 'overlay',
    fields: [
      { key: 'position', label: '窗体坐标', type: 'coordinate', step: 0.000001 },
      { key: 'title', label: '标题', type: 'text' },
      { key: 'content', label: '内容', type: 'text' },
    ],
    defaults: { position: [116.397428, 39.90923], title: 'BaseAmap', content: '这是一个可配置的信息窗体。' },
    /** 打开可配置标题和内容的信息窗体。 */
    execute(context, values) {
      context.amap.openInfoWindow({ content: `<div style="padding:8px 10px"><strong>${values.title}</strong><p>${values.content}</p></div>`, offset: [0, -20] }, values.position)
      return values
    },
    /** 生成信息窗体调用代码。 */
    createCode(values) {
      return createVueCode('在指定坐标打开信息窗体。', 'amapRef.value?.openInfoWindow({ content: params.content }, params.position)', values)
    },
  },
  {
    key: 'clear-overlays',
    label: '清空覆盖物',
    category: 'overlay',
    fields: [],
    defaults: {},
    /** 清空 BaseAmap 当前管理的全部覆盖物。 */
    execute(context) {
      clearOverlays(context)
      return { cleared: true }
    },
    /** 生成清空覆盖物调用代码。 */
    createCode(values) {
      return createVueCode('清空组件创建的全部覆盖物。', 'amapRef.value?.clearOverlays()', values)
    },
  },
  {
    key: 'locate',
    label: '浏览器定位',
    category: 'service',
    fields: [
      { key: 'enableHighAccuracy', label: '高精度定位', type: 'boolean' },
      { key: 'timeout', label: '超时时间（毫秒）', type: 'number', min: 1000, max: 60000, step: 1000 },
    ],
    defaults: { enableHighAccuracy: true, timeout: 10000 },
    /** 调用浏览器定位插件获取当前位置并聚焦地图。 */
    async execute(context, values) {
      const result = await context.amap.locate(values)
      focusSearchPosition(context, result?.position, '当前位置')
      return result
    },
    /** 生成浏览器定位调用代码。 */
    createCode(values) {
      return createVueCode('调用浏览器定位服务并移动地图。', `const result = await amapRef.value?.locate(params)
  const position = result?.position
  if (position) amapRef.value?.setZoomAndCenter(16, [position.lng, position.lat])`, values)
    },
  },
  {
    key: 'auto-complete',
    label: '输入提示 AutoComplete',
    category: 'service',
    fields: [
      { key: 'keyword', label: '输入关键词', type: 'text' },
      { key: 'city', label: '城市限制', type: 'text' },
    ],
    defaults: { keyword: '天安', city: '北京市' },
    /** 根据输入关键词获取地点提示并聚焦到首个有效结果。 */
    async execute(context, values) {
      const result = await context.amap.autoComplete(values.keyword, { city: values.city })
      const tip = result?.tips?.find((item: any) => item?.location)
      let position = tip?.location
      if (!position) {
        const geocodeResult = await context.amap.geocode(values.keyword, { city: values.city })
        position = geocodeResult?.geocodes?.[0]?.location
      }
      focusSearchPosition(context, position, tip?.name || values.keyword)
      return result
    },
    /** 生成输入提示调用代码。 */
    createCode(values) {
      return createVueCode('根据关键词获取输入提示并移动地图。', `const result = await amapRef.value?.autoComplete(params.keyword, params)
  const tip = result?.tips?.find(item => item.location)
  if (tip?.location) amapRef.value?.setZoomAndCenter(16, [tip.location.lng, tip.location.lat])`, values)
    },
  },
  {
    key: 'regeocode',
    label: '逆地理编码',
    category: 'service',
    fields: [
      { key: 'position', label: '经纬度坐标', type: 'coordinate', step: 0.000001 },
      { key: 'radius', label: '搜索半径（米）', type: 'number', min: 50, max: 5000, step: 50 },
    ],
    defaults: { position: [116.397428, 39.90923], radius: 1000 },
    /** 将经纬度转换为结构化地址并聚焦到该坐标。 */
    async execute(context, values) {
      const result = await context.amap.regeocode(values.position, { radius: values.radius })
      focusSearchPosition(context, values.position, result?.regeocode?.formattedAddress || '逆地理编码位置')
      return result
    },
    /** 生成逆地理编码调用代码。 */
    createCode(values) {
      return createVueCode('将经纬度转换为地址并移动地图。', `const result = await amapRef.value?.regeocode(params.position, params)
  amapRef.value?.setZoomAndCenter(16, params.position)`, values)
    },
  },
  {
    key: 'clear-route',
    label: '清除路线',
    category: 'route',
    fields: [],
    defaults: {},
    /** 清除当前路线服务和地图路线结果。 */
    execute(context) {
      clearRoute(context)
      return { cleared: true }
    },
    /** 生成清除路线调用代码。 */
    createCode(values) {
      return createVueCode('清除当前路线规划结果。', 'amapRef.value?.clearRoute()', values)
    },
  },
  {
    key: 'get-map',
    label: '获取地图实例',
    category: 'native',
    fields: [],
    defaults: {},
    /** 获取地图实例并返回当前视图摘要。 */
    execute(context) {
      const map = context.amap.getMap()
      const center = map.getCenter?.()
      return { constructor: map.constructor?.name, zoom: map.getZoom?.(), center: center ? [center.lng, center.lat] : null }
    },
    /** 生成获取地图实例调用代码。 */
    createCode(values) {
      return createVueCode('获取地图实例并读取当前缩放级别。', 'const map = amapRef.value?.getMap()\n  const zoom = map?.getZoom()', values)
    },
  },
  {
    key: 'get-amap',
    label: '获取 AMap API',
    category: 'native',
    fields: [],
    defaults: {},
    /** 获取高德 API 构造器和版本信息。 */
    execute(context) {
      const amap = context.amap.getAMap()
      return { version: amap.version, hasMarker: typeof amap.Marker === 'function', hasPolygon: typeof amap.Polygon === 'function' }
    },
    /** 生成获取 AMap API 调用代码。 */
    createCode(values) {
      return createVueCode('获取 AMap 全局 API。', 'const AMap = amapRef.value?.getAMap()\n  console.log(AMap.version)', values)
    },
  },
  {
    key: 'load-plugin',
    label: '加载任意插件',
    category: 'native',
    fields: [{ key: 'plugin', label: '插件名称', type: 'text', hint: '例如 AMap.RangingTool、AMap.PlaceSearch' }],
    defaults: { plugin: 'AMap.RangingTool' },
    /** 按插件名称加载任意高德扩展能力。 */
    execute(context, values) {
      return context.amap.loadPlugin(values.plugin).then(() => ({ plugin: values.plugin, loaded: true }))
    },
    /** 生成插件加载调用代码。 */
    createCode(values) {
      return createVueCode('按需加载高德插件。', 'await amapRef.value?.loadPlugin(params.plugin)', values)
    },
  },
  {
    key: 'create-layer',
    label: '创建任意地图图层',
    category: 'native',
    fields: [
      { key: 'type', label: '图层构造器', type: 'text', hint: '例如 TileLayer、Satellite、RoadNet' },
      { key: 'options', label: '图层参数', type: 'json' },
    ],
    defaults: { type: 'TileLayer', options: { opacity: 0.5, zIndex: 10 } },
    /** 按构造器名称创建并添加任意地图图层。 */
    execute(context, values) {
      const layer = context.amap.createLayer(values.type, values.options)
      context.registerCleanup(() => context.amap.removeLayer(layer))
      return { type: values.type, created: true }
    },
    /** 生成地图图层创建代码。 */
    createCode(values) {
      return createVueCode('创建并添加任意地图图层。', 'const layer = amapRef.value?.createLayer(params.type, params.options)', values)
    },
  },
  {
    key: 'set-view',
    label: '中心点与缩放',
    category: 'view',
    fields: [
      { key: 'center', label: '中心坐标', type: 'coordinate', step: 0.000001 },
      { key: 'zoom', label: '缩放级别', type: 'slider', min: 3, max: 20, step: 1 },
      { key: 'pitch', label: '俯仰角', type: 'slider', min: 0, max: 80, step: 1 },
      { key: 'rotation', label: '旋转角', type: 'slider', min: 0, max: 360, step: 1 },
    ],
    defaults: { center: [116.397428, 39.90923], zoom: 13, pitch: 45, rotation: 15 },
    /** 设置地图中心、缩放、俯仰和旋转。 */
    execute(context, values) {
      context.amap.setZoomAndCenter(values.zoom, values.center)
      context.amap.setPitch(values.pitch)
      context.amap.setRotation(values.rotation)
      return values
    },
    /** 生成地图视图调用代码。 */
    createCode(values) {
      return createVueCode('设置地图中心点、缩放、俯仰角和旋转角。', `amapRef.value?.setZoomAndCenter(params.zoom, params.center)
  amapRef.value?.setPitch(params.pitch)
  amapRef.value?.setRotation(params.rotation)`, values)
    },
  },
  {
    key: 'set-style',
    label: '地图主题样式',
    category: 'view',
    fields: [{
      key: 'style', label: '地图样式', type: 'select', options: [
        { label: '标准', value: 'amap://styles/normal' },
        { label: '清新', value: 'amap://styles/fresh' },
        { label: '深色', value: 'amap://styles/dark' },
        { label: '灰色', value: 'amap://styles/grey' },
      ],
    }],
    defaults: { style: 'amap://styles/normal' },
    /** 设置地图主题。 */
    execute(context, values) {
      context.amap.setMapStyle(values.style)
      return values
    },
    /** 生成地图主题调用代码。 */
    createCode(values) {
      return createVueCode('设置地图主题样式。', 'amapRef.value?.setMapStyle(params.style)', values)
    },
  },
  {
    key: 'add-marker',
    label: '点标记 Marker',
    category: 'overlay',
    fields: [
      { key: 'position', label: '标记坐标', type: 'coordinate', step: 0.000001 },
      { key: 'title', label: '标记标题', type: 'text' },
      { key: 'draggable', label: '允许拖拽', type: 'boolean' },
    ],
    defaults: { position: [116.397428, 39.90923], title: '天安门', draggable: true },
    /** 创建可配置点标记。 */
    execute(context, values) {
      const marker = context.amap.addMarker(values)
      context.registerCleanup(() => context.amap.removeOverlay(marker))
      return { type: 'Marker', ...values }
    },
    clear: clearOverlays,
    /** 生成点标记调用代码。 */
    createCode(values) {
      return createVueCode('创建并添加点标记。', 'amapRef.value?.addMarker(params)', values)
    },
  },
  {
    key: 'add-polyline',
    label: '折线 Polyline',
    category: 'overlay',
    fields: [
      { key: 'path', label: '折线路径', type: 'coordinates' },
      { key: 'strokeColor', label: '线条颜色', type: 'color' },
      { key: 'strokeWeight', label: '线条宽度', type: 'slider', min: 1, max: 16, step: 1 },
      { key: 'showDir', label: '显示方向', type: 'boolean' },
    ],
    defaults: { path: [[116.35, 39.89], [116.39, 39.92], [116.44, 39.9]], strokeColor: '#168bff', strokeWeight: 6, showDir: true },
    /** 创建可配置折线。 */
    execute(context, values) {
      const polyline = context.amap.addPolyline(values)
      context.amap.setFitView([polyline])
      context.registerCleanup(() => context.amap.removeOverlay(polyline))
      return { type: 'Polyline', ...values }
    },
    clear: clearOverlays,
    /** 生成折线调用代码。 */
    createCode(values) {
      return createVueCode('创建折线并自动调整视野。', `const polyline = amapRef.value?.addPolyline(params)
  amapRef.value?.setFitView(polyline ? [polyline] : [])`, values)
    },
  },
  {
    key: 'add-polygon',
    label: '多边形 Polygon',
    category: 'overlay',
    fields: [
      { key: 'path', label: '多边形路径', type: 'coordinates' },
      { key: 'strokeColor', label: '边线颜色', type: 'color' },
      { key: 'fillColor', label: '填充颜色', type: 'color' },
      { key: 'fillOpacity', label: '填充透明度', type: 'slider', min: 0, max: 1, step: 0.05 },
    ],
    defaults: { path: [[116.36, 39.9], [116.38, 39.94], [116.42, 39.93], [116.41, 39.89]], strokeColor: '#23764d', fillColor: '#78c79c', fillOpacity: 0.45 },
    /** 创建可配置多边形。 */
    execute(context, values) {
      const polygon = context.amap.addPolygon(values)
      context.amap.setFitView([polygon])
      context.registerCleanup(() => context.amap.removeOverlay(polygon))
      return { type: 'Polygon', ...values }
    },
    clear: clearOverlays,
    /** 生成多边形调用代码。 */
    createCode(values) {
      return createVueCode('创建多边形覆盖物。', 'amapRef.value?.addPolygon(params)', values)
    },
  },
  {
    key: 'add-circle',
    label: '圆形 Circle',
    category: 'overlay',
    fields: [
      { key: 'center', label: '圆心坐标', type: 'coordinate', step: 0.000001 },
      { key: 'radius', label: '半径（米）', type: 'number', min: 10, max: 50000, step: 100 },
      { key: 'strokeColor', label: '边线颜色', type: 'color' },
      { key: 'fillColor', label: '填充颜色', type: 'color' },
    ],
    defaults: { center: [116.397428, 39.90923], radius: 1800, strokeColor: '#d97706', fillColor: '#fde68a', fillOpacity: 0.4 },
    /** 创建可配置圆形覆盖物。 */
    execute(context, values) {
      const circle = context.amap.addCircle(values)
      context.amap.setFitView([circle])
      context.registerCleanup(() => context.amap.removeOverlay(circle))
      return { type: 'Circle', ...values }
    },
    clear: clearOverlays,
    /** 生成圆形覆盖物调用代码。 */
    createCode(values) {
      return createVueCode('创建圆形覆盖物。', 'amapRef.value?.addCircle(params)', values)
    },
  },
  {
    key: 'add-control',
    label: '地图控件',
    category: 'control',
    fields: [{
      key: 'type', label: '控件类型', type: 'select', options: [
        { label: '比例尺', value: 'scale' },
        { label: '工具条', value: 'toolbar' },
        { label: '3D 控制条', value: 'controlbar' },
        { label: '地图类型', value: 'maptype' },
        { label: '鹰眼', value: 'hawkeye' },
      ],
    }],
    defaults: { type: 'scale' },
    /** 加载并添加指定地图控件。 */
    async execute(context, values) {
      const control = await context.amap.addControl(values.type)
      context.registerCleanup(() => context.amap.removeControl(control))
      return { type: values.type, created: true }
    },
    /** 生成地图控件调用代码。 */
    createCode(values) {
      return createVueCode('加载并添加地图控件。', 'await amapRef.value?.addControl(params.type)', values)
    },
  },
  {
    key: 'set-traffic',
    label: '实时交通图层',
    category: 'control',
    fields: [
      { key: 'visible', label: '显示交通', type: 'boolean' },
      { key: 'autoRefresh', label: '自动刷新', type: 'boolean' },
      { key: 'interval', label: '刷新间隔（秒）', type: 'number', min: 30, max: 3600, step: 30 },
    ],
    defaults: { visible: true, autoRefresh: true, interval: 180 },
    /** 切换实时交通图层。 */
    execute(context, values) {
      context.amap.setTraffic(values.visible, { autoRefresh: values.autoRefresh, interval: values.interval })
      return values
    },
    clear: clearTraffic,
    /** 生成实时交通调用代码。 */
    createCode(values) {
      return createVueCode('显示或隐藏实时交通图层。', 'amapRef.value?.setTraffic(params.visible, params)', values)
    },
  },
  {
    key: 'place-search',
    label: '地点搜索',
    category: 'service',
    fields: [
      { key: 'keyword', label: '搜索关键词', type: 'text' },
      { key: 'city', label: '城市', type: 'text' },
      { key: 'pageSize', label: '返回数量', type: 'number', min: 1, max: 50, step: 1 },
    ],
    defaults: { keyword: '天安门', city: '北京市', pageSize: 10 },
    /** 调用地点搜索服务并聚焦到首个搜索结果。 */
    async execute(context, values) {
      const result = await context.amap.searchPlace(values.keyword, { city: values.city, pageSize: values.pageSize })
      const place = result?.poiList?.pois?.find((item: any) => item?.location)
      let position = place?.location
      if (!position) {
        const geocodeResult = await context.amap.geocode(values.keyword, { city: values.city })
        position = geocodeResult?.geocodes?.[0]?.location
      }
      focusSearchPosition(context, position, place?.name || values.keyword)
      return result
    },
    /** 生成地点搜索调用代码。 */
    createCode(values) {
      return createVueCode('按关键词搜索地点并移动地图。', `const result = await amapRef.value?.searchPlace(params.keyword, params)
  const place = result?.poiList?.pois?.find(item => item.location)
  if (place?.location) amapRef.value?.setZoomAndCenter(16, [place.location.lng, place.location.lat])`, values)
    },
  },
  {
    key: 'geocode',
    label: '地理编码',
    category: 'service',
    fields: [
      { key: 'address', label: '地址', type: 'text' },
      { key: 'city', label: '城市', type: 'text' },
    ],
    defaults: { address: '北京市东城区天安门广场', city: '北京市' },
    /** 将地址转换为经纬度并聚焦到解析结果。 */
    async execute(context, values) {
      const result = await context.amap.geocode(values.address, { city: values.city })
      const geocode = result?.geocodes?.[0]
      focusSearchPosition(context, geocode?.location, geocode?.formattedAddress || values.address)
      return result
    },
    /** 生成地理编码调用代码。 */
    createCode(values) {
      return createVueCode('将地址转换为经纬度并移动地图。', `const result = await amapRef.value?.geocode(params.address, params)
  const location = result?.geocodes?.[0]?.location
  if (location) amapRef.value?.setZoomAndCenter(16, [location.lng, location.lat])`, values)
    },
  },
  {
    key: 'plan-route-name',
    label: '名称路线规划',
    category: 'route',
    defaultMethod: true,
    fields: [
      { key: 'type', label: '路线类型', type: 'select', options: [
        { label: '驾车', value: 'driving' },
        { label: '步行', value: 'walking' },
        { label: '骑行', value: 'riding' },
        { label: '公交', value: 'transfer' },
      ] },
      { key: 'startName', label: '起点名称', type: 'text' },
      { key: 'endName', label: '终点名称', type: 'text' },
      { key: 'city', label: '城市', type: 'text' },
    ],
    defaults: { type: 'driving', startName: '北京站', endName: '天安门', city: '北京市' },
    /** 将起终点名称解析成坐标后规划路线。 */
    async execute(context, values) {
      const [start, end] = await Promise.all([
        resolveRouteName(context, values.startName, values.city),
        resolveRouteName(context, values.endName, values.city),
      ])
      return context.amap.planRoute(values.type, start, end, { city: values.city, map: context.amap.getMap() })
    },
    clear: clearRoute,
    /** 生成按地点名称规划路线的调用代码。 */
    createCode(values) {
      return createVueCode('将起终点名称解析成坐标后规划路线。', `const [startResult, endResult] = await Promise.all([
    amapRef.value?.geocode(params.startName, { city: params.city }),
    amapRef.value?.geocode(params.endName, { city: params.city }),
  ])
  const startLocation = startResult?.geocodes?.[0]?.location
  const endLocation = endResult?.geocodes?.[0]?.location
  const start = [startLocation.lng, startLocation.lat]
  const end = [endLocation.lng, endLocation.lat]
  const result = await amapRef.value?.planRoute(params.type, start, end, { city: params.city, map: amapRef.value?.getMap() })`, values)
    },
  },
  {
    key: 'plan-route',
    label: '坐标路线规划',
    category: 'route',
    fields: [
      { key: 'type', label: '路线类型', type: 'select', options: [
        { label: '驾车', value: 'driving' },
        { label: '步行', value: 'walking' },
        { label: '骑行', value: 'riding' },
        { label: '公交', value: 'transfer' },
      ] },
      { key: 'start', label: '起点坐标', type: 'coordinate', step: 0.000001 },
      { key: 'end', label: '终点坐标', type: 'coordinate', step: 0.000001 },
      { key: 'city', label: '城市', type: 'text' },
    ],
    defaults: { type: 'driving', start: [116.427281, 39.903719], end: [116.397428, 39.90923], city: '北京市' },
    /** 规划驾车、步行、骑行或公交路线。 */
    execute(context, values) {
      return context.amap.planRoute(values.type, values.start, values.end, { city: values.city, map: context.amap.getMap() })
    },
    clear: clearRoute,
    /** 生成路线规划调用代码。 */
    createCode(values) {
      return createVueCode('规划指定出行方式的路线。', 'const result = await amapRef.value?.planRoute(params.type, params.start, params.end, { ...params, map: amapRef.value?.getMap() })', values)
    },
  },
  {
    key: 'native-call',
    label: '调用地图原生方法',
    category: 'native',
    fields: [
      { key: 'method', label: '地图方法名', type: 'text', hint: '例如 getZoom、getCenter、setLang' },
      { key: 'args', label: '方法参数数组', type: 'json' },
    ],
    defaults: { method: 'getZoom', args: [] },
    /** 透传调用地图实例的任意公开方法。 */
    execute(context, values) {
      return { method: values.method, result: context.amap.call(values.method, ...(values.args || [])) }
    },
    /** 生成地图原生方法透传代码。 */
    createCode(values) {
      return createVueCode('通过通用入口调用地图原生方法。', 'const result = amapRef.value?.call(params.method, ...params.args)', values)
    },
  },
  {
    key: 'native-create',
    label: '创建任意原生对象',
    category: 'native',
    fields: [
      { key: 'type', label: '构造器名称', type: 'text', hint: '例如 Marker、Ellipse、BezierCurve' },
      { key: 'options', label: '构造参数', type: 'json' },
    ],
    defaults: { type: 'Marker', options: { position: [116.397428, 39.90923], title: '原生 Marker' } },
    /** 创建并添加任意高德覆盖物构造器实例。 */
    execute(context, values) {
      const overlay = context.amap.create(values.type, values.options)
      context.amap.addOverlay(overlay, values.type, values.options)
      context.registerCleanup(() => context.amap.removeOverlay(overlay))
      return { type: values.type, options: values.options }
    },
    clear: clearOverlays,
    /** 生成原生构造器调用代码。 */
    createCode(values) {
      return createVueCode('按构造器名称创建任意高德原生对象。', `const overlay = amapRef.value?.create(params.type, params.options)
  if (overlay) amapRef.value?.addOverlay(overlay, params.type, params.options)`, values)
    },
  },
  {
    key: 'set-center',
    label: '设置中心点',
    category: 'view',
    fields: [{ key: 'center', label: '中心坐标', type: 'coordinate', step: 0.000001 }],
    defaults: { center: [121.473667, 31.230525] },
    /** 设置地图中心点并返回最终坐标。 */
    execute(context, values) {
      context.amap.setCenter(values.center)
      return { center: values.center }
    },
    /** 生成设置地图中心点的调用代码。 */
    createCode(values) {
      return createVueCode('设置地图中心点。', 'amapRef.value?.setCenter(params.center)', values)
    },
  },
  {
    key: 'get-center',
    label: '获取中心点',
    category: 'view',
    fields: [],
    defaults: {},
    /** 读取地图当前中心点并转换成坐标数组。 */
    execute(context) {
      return { center: formatPosition(context.amap.getCenter()) }
    },
    /** 生成读取地图中心点的调用代码。 */
    createCode(values) {
      return createVueCode('读取地图当前中心点。', 'const center = amapRef.value?.getCenter()', values)
    },
  },
  {
    key: 'set-zoom',
    label: '设置缩放级别',
    category: 'view',
    fields: [{ key: 'zoom', label: '缩放级别', type: 'slider', min: 3, max: 20, step: 1 }],
    defaults: { zoom: 15 },
    /** 设置地图缩放级别。 */
    execute(context, values) {
      context.amap.setZoom(values.zoom)
      return { zoom: values.zoom }
    },
    /** 生成设置缩放级别的调用代码。 */
    createCode(values) {
      return createVueCode('设置地图缩放级别。', 'amapRef.value?.setZoom(params.zoom)', values)
    },
  },
  {
    key: 'get-zoom',
    label: '获取缩放级别',
    category: 'view',
    fields: [],
    defaults: {},
    /** 读取地图当前缩放级别。 */
    execute(context) {
      return { zoom: context.amap.getZoom() }
    },
    /** 生成读取缩放级别的调用代码。 */
    createCode(values) {
      return createVueCode('读取地图当前缩放级别。', 'const zoom = amapRef.value?.getZoom()', values)
    },
  },
  {
    key: 'set-zoom-center',
    label: '缩放与中心点',
    category: 'view',
    fields: [
      { key: 'zoom', label: '缩放级别', type: 'slider', min: 3, max: 20, step: 1 },
      { key: 'center', label: '中心坐标', type: 'coordinate', step: 0.000001 },
    ],
    defaults: { zoom: 14, center: [113.264385, 23.129112] },
    /** 同时设置地图缩放级别和中心点。 */
    execute(context, values) {
      context.amap.setZoomAndCenter(values.zoom, values.center)
      return values
    },
    /** 生成同时设置缩放和中心点的调用代码。 */
    createCode(values) {
      return createVueCode('同时设置地图缩放级别和中心点。', 'amapRef.value?.setZoomAndCenter(params.zoom, params.center)', values)
    },
  },
  {
    key: 'get-bounds',
    label: '获取显示边界',
    category: 'view',
    fields: [],
    defaults: {},
    /** 读取地图当前显示边界。 */
    execute(context) {
      return formatBounds(context.amap.getBounds())
    },
    /** 生成读取地图边界的调用代码。 */
    createCode(values) {
      return createVueCode('读取地图当前显示边界。', 'const bounds = amapRef.value?.getBounds()', values)
    },
  },
  {
    key: 'set-fit-view',
    label: '覆盖物自适应视野',
    category: 'view',
    fields: [{ key: 'positions', label: '标记坐标数组', type: 'coordinates' }],
    defaults: { positions: [[116.28, 39.86], [116.51, 40.01]] },
    /** 创建两个标记并自动调整地图视野。 */
    execute(context, values) {
      const overlays = values.positions.map((position: number[], index: number) => context.amap.addMarker({ position, title: `视野标记${index + 1}` }))
      context.amap.setFitView(overlays)
      overlays.forEach((overlay: any) => context.registerCleanup(() => context.amap.removeOverlay(overlay)))
      return { fitted: true, positions: values.positions }
    },
    clear: clearOverlays,
    /** 生成覆盖物自适应视野的调用代码。 */
    createCode(values) {
      return createVueCode('创建标记并自动调整视野。', `const markers = params.positions.map(position => amapRef.value?.addMarker({ position }))
  amapRef.value?.setFitView(markers)`, values)
    },
  },
  {
    key: 'pan-by',
    label: '按像素平移',
    category: 'view',
    fields: [
      { key: 'x', label: '水平像素', type: 'number', min: -1000, max: 1000, step: 10 },
      { key: 'y', label: '垂直像素', type: 'number', min: -1000, max: 1000, step: 10 },
      { key: 'duration', label: '动画时长（毫秒）', type: 'number', min: 0, max: 5000, step: 100 },
    ],
    defaults: { x: 180, y: 80, duration: 500 },
    /** 按指定像素距离平移地图。 */
    execute(context, values) {
      context.amap.panBy(values.x, values.y, values.duration)
      return values
    },
    /** 生成按像素平移地图的调用代码。 */
    createCode(values) {
      return createVueCode('按像素距离平移地图。', 'amapRef.value?.panBy(params.x, params.y, params.duration)', values)
    },
  },
  {
    key: 'set-view-mode',
    label: '切换 2D / 3D',
    category: 'view',
    fields: [{
      key: 'viewMode', label: '视图模式', type: 'select', options: [
        { label: '二维地图', value: '2D' },
        { label: '三维地图', value: '3D' },
      ],
    }],
    defaults: { viewMode: '3D' },
    /** 重建地图并切换二维或三维视图。 */
    async execute(context, values) {
      await context.amap.setViewMode(values.viewMode)
      return values
    },
    /** 生成切换地图视图模式的调用代码。 */
    createCode(values) {
      return createVueCode('切换二维或三维地图视图。', 'await amapRef.value?.setViewMode(params.viewMode)', values)
    },
  },
  {
    key: 'set-pitch',
    label: '设置俯仰角',
    category: 'view',
    fields: [{ key: 'pitch', label: '俯仰角', type: 'slider', min: 0, max: 80, step: 1 }],
    defaults: { pitch: 60 },
    /** 设置三维地图俯仰角。 */
    execute(context, values) {
      context.amap.setPitch(values.pitch)
      return values
    },
    /** 生成设置俯仰角的调用代码。 */
    createCode(values) {
      return createVueCode('设置三维地图俯仰角。', 'amapRef.value?.setPitch(params.pitch)', values)
    },
  },
  {
    key: 'set-rotation',
    label: '设置旋转角',
    category: 'view',
    fields: [{ key: 'rotation', label: '旋转角', type: 'slider', min: 0, max: 360, step: 1 }],
    defaults: { rotation: 45 },
    /** 设置地图旋转角度。 */
    execute(context, values) {
      context.amap.setRotation(values.rotation)
      return values
    },
    /** 生成设置地图旋转角的调用代码。 */
    createCode(values) {
      return createVueCode('设置地图旋转角度。', 'amapRef.value?.setRotation(params.rotation)', values)
    },
  },
  {
    key: 'set-status',
    label: '设置交互状态',
    category: 'view',
    fields: [
      { key: 'dragEnable', label: '允许拖拽', type: 'boolean' },
      { key: 'zoomEnable', label: '允许缩放', type: 'boolean' },
      { key: 'doubleClickZoom', label: '允许双击缩放', type: 'boolean' },
    ],
    defaults: { dragEnable: false, zoomEnable: false, doubleClickZoom: false },
    /** 设置地图拖拽与缩放交互状态。 */
    execute(context, values) {
      context.amap.setStatus(values)
      context.registerCleanup(() => context.amap.setStatus({ dragEnable: true, zoomEnable: true, doubleClickZoom: true }))
      return values
    },
    /** 恢复地图默认交互状态。 */
    clear(context) {
      context.amap.setStatus({ dragEnable: true, zoomEnable: true, doubleClickZoom: true })
    },
    /** 生成设置地图交互状态的调用代码。 */
    createCode(values) {
      return createVueCode('设置地图拖拽和缩放交互状态。', 'amapRef.value?.setStatus(params)', values)
    },
  },
  {
    key: 'event-on',
    label: '持续监听事件',
    category: 'event',
    fields: [{
      key: 'eventName', label: '事件名称', type: 'select', options: [
        { label: '地图点击', value: 'click' },
        { label: '移动结束', value: 'moveend' },
        { label: '缩放结束', value: 'zoomend' },
      ],
    }],
    defaults: { eventName: 'click' },
    /** 持续监听地图事件并将触发结果写入结果区。 */
    execute(context, values) {
      const handler = (event: any) => context.reportResult(formatMapEvent(values.eventName, event))
      context.amap.on(values.eventName, handler)
      context.registerCleanup(() => context.amap.off(values.eventName, handler))
      return { listening: true, event: values.eventName }
    },
    /** 生成持续监听地图事件的调用代码。 */
    createCode(values) {
      return createVueCode('持续监听地图原生事件。', `const handler = event => console.log(event)
  amapRef.value?.on(params.eventName, handler)`, values)
    },
  },
  {
    key: 'event-off',
    label: '取消事件监听',
    category: 'event',
    fields: [{
      key: 'eventName', label: '事件名称', type: 'select', options: [
        { label: '地图点击', value: 'click' },
        { label: '移动结束', value: 'moveend' },
        { label: '缩放结束', value: 'zoomend' },
      ],
    }],
    defaults: { eventName: 'click' },
    /** 注册并立即取消同一个事件处理函数，演示正确的取消方式。 */
    execute(context, values) {
      const handler = () => undefined
      context.amap.on(values.eventName, handler)
      context.amap.off(values.eventName, handler)
      return { removed: true, event: values.eventName }
    },
    /** 生成取消地图事件监听的调用代码。 */
    createCode(values) {
      return createVueCode('取消指定地图事件监听。', `const handler = event => console.log(event)
  amapRef.value?.on(params.eventName, handler)
  amapRef.value?.off(params.eventName, handler)`, values)
    },
  },
  {
    key: 'event-once',
    label: '单次监听事件',
    category: 'event',
    fields: [{
      key: 'eventName', label: '事件名称', type: 'select', options: [
        { label: '地图点击', value: 'click' },
        { label: '移动结束', value: 'moveend' },
        { label: '缩放结束', value: 'zoomend' },
      ],
    }],
    defaults: { eventName: 'click' },
    /** 监听一次地图事件并在触发后自动解绑。 */
    execute(context, values) {
      const cancel = context.amap.once(values.eventName, (event: any) => context.reportResult(formatMapEvent(values.eventName, event)))
      context.registerCleanup(cancel)
      return { listeningOnce: true, event: values.eventName }
    },
    /** 生成单次监听地图事件的调用代码。 */
    createCode(values) {
      return createVueCode('监听一次地图原生事件。', 'const cancel = amapRef.value?.once(params.eventName, event => console.log(event))', values)
    },
  },
  {
    key: 'add-overlay',
    label: '添加外部覆盖物',
    category: 'overlay',
    fields: [{ key: 'position', label: '标记坐标', type: 'coordinate', step: 0.000001 }],
    defaults: { position: [116.397428, 39.90923] },
    /** 创建外部标记并通过通用入口添加到地图。 */
    execute(context, values) {
      const overlay = context.amap.create('Marker', { position: values.position, title: '外部覆盖物' })
      context.amap.addOverlay(overlay, 'Marker', { position: values.position, title: '外部覆盖物' })
      context.registerCleanup(() => context.amap.removeOverlay(overlay))
      return { added: true, position: values.position }
    },
    clear: clearOverlays,
    /** 生成添加外部覆盖物的调用代码。 */
    createCode(values) {
      return createVueCode('创建并添加外部覆盖物。', `const marker = amapRef.value?.create('Marker', params)
  if (marker) amapRef.value?.addOverlay(marker, 'Marker', params)`, values)
    },
  },
  {
    key: 'remove-overlay',
    label: '删除指定覆盖物',
    category: 'overlay',
    fields: [],
    defaults: {},
    /** 创建两个标记并删除其中一个，保留标记用于直观看出删除结果。 */
    execute(context) {
      const removedOverlay = context.amap.addMarker({ position: [116.38, 39.9], title: '将被删除' })
      const retainedOverlay = context.amap.addMarker({ position: [116.42, 39.92], title: '保留标记' })
      context.amap.removeOverlay(removedOverlay)
      context.amap.setFitView([retainedOverlay])
      context.registerCleanup(() => context.amap.removeOverlay(retainedOverlay))
      return { removed: true, retained: [116.42, 39.92] }
    },
    clear: clearOverlays,
    /** 生成删除指定覆盖物的调用代码。 */
    createCode(values) {
      return createVueCode('创建标记后删除指定实例。', `const marker = amapRef.value?.addMarker({ position: [116.397428, 39.90923] })
  if (marker) amapRef.value?.removeOverlay(marker)`, values)
    },
  },
  {
    key: 'clear-map',
    label: '清空地图覆盖物',
    category: 'overlay',
    fields: [],
    defaults: {},
    /** 调用原生 clearMap 清空地图全部覆盖物。 */
    execute(context) {
      context.amap.clearMap()
      return { cleared: true }
    },
    /** 生成清空地图全部覆盖物的调用代码。 */
    createCode(values) {
      return createVueCode('清空地图上的全部覆盖物。', 'amapRef.value?.clearMap()', values)
    },
  },
  {
    key: 'add-layer',
    label: '添加卫星图层',
    category: 'control',
    fields: [],
    defaults: {},
    /** 创建并添加卫星图层。 */
    execute(context) {
      const layer = createSatelliteLayer(context)
      context.amap.addLayer(layer)
      context.registerCleanup(() => context.amap.removeLayer(layer))
      return { added: true, type: 'Satellite' }
    },
    /** 生成添加卫星图层的调用代码。 */
    createCode(values) {
      return createVueCode('创建并添加卫星图层。', `const amapApi = amapRef.value?.getAMap()
  const layer = new amapApi.TileLayer.Satellite()
  amapRef.value?.addLayer(layer)`, values)
    },
  },
  {
    key: 'remove-layer',
    label: '删除指定图层',
    category: 'control',
    fields: [],
    defaults: {},
    /** 添加卫星图层后立即删除，验证图层删除入口。 */
    execute(context) {
      const layer = createSatelliteLayer(context)
      context.amap.addLayer(layer)
      context.amap.removeLayer(layer)
      return { removed: true, type: 'Satellite' }
    },
    /** 生成删除指定地图图层的调用代码。 */
    createCode(values) {
      return createVueCode('创建卫星图层后删除指定实例。', `const amapApi = amapRef.value?.getAMap()
  const layer = new amapApi.TileLayer.Satellite()
  amapRef.value?.addLayer(layer)
  amapRef.value?.removeLayer(layer)`, values)
    },
  },
  {
    key: 'remove-control',
    label: '删除指定控件',
    category: 'control',
    fields: [],
    defaults: {},
    /** 添加比例尺控件后立即删除，验证控件删除入口。 */
    async execute(context) {
      const control = await context.amap.addControl('scale')
      context.amap.removeControl(control)
      return { removed: true, type: 'scale' }
    },
    /** 生成删除指定地图控件的调用代码。 */
    createCode(values) {
      return createVueCode('创建比例尺控件后删除指定实例。', `const control = await amapRef.value?.addControl('scale')
  if (control) amapRef.value?.removeControl(control)`, values)
    },
  },
  {
    key: 'resize-map',
    label: '刷新地图尺寸',
    category: 'lifecycle',
    fields: [],
    defaults: {},
    /** 主动刷新地图画布尺寸并返回当前像素大小。 */
    execute(context) {
      context.amap.resizeMap()
      const size = context.amap.getMap().getSize()
      return { width: size.width, height: size.height }
    },
    /** 生成刷新地图画布尺寸的调用代码。 */
    createCode(values) {
      return createVueCode('外部容器变化后主动刷新地图尺寸。', 'amapRef.value?.resizeMap()', values)
    },
  },
  {
    key: 'retry-load',
    label: '重新加载地图',
    category: 'lifecycle',
    fields: [],
    defaults: {},
    /** 销毁当前地图实例并重新执行初始化。 */
    execute(context) {
      context.amap.retryLoad()
      return { reloading: true }
    },
    /** 生成由按钮触发地图重新加载的调用代码。 */
    createCode() {
      return `<template>
  <BaseAmap ref="amapRef" height="520px" />
  <el-button @click="reloadMap">重新加载</el-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'

const amapRef = ref<InstanceType<typeof BaseAmap>>()

/** 主动销毁并重新加载地图实例。 */
function reloadMap() {
  amapRef.value?.retryLoad()
}
<\/script>`
    },
  },
]
