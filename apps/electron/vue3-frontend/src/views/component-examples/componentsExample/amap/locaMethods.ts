import type { mapMethodContext, mapMethodDefinition, mapMethodField } from './types'

interface locaLayerConfig {
  /** 方法唯一标识。 */
  key: string
  /** 方法展示名称。 */
  label: string
  /** 方法分类。 */
  category: string
  /** Loca 图层构造器名称。 */
  type: string
  /** 默认数据与样式参数。 */
  defaults: Record<string, any>
  /** 个性化表单字段。 */
  fields: mapMethodField[]
  /** 从表单参数生成图层样式。 */
  createStyle: (values: Record<string, any>) => Record<string, any>
  /** 是否在创建后启动动画。 */
  animate?: boolean
}

/** Loca 方法分类名称。 */
export const locaCategoryLabels: Record<string, string> = {
  point: '点可视化',
  line: '线与飞线',
  polygon: '面与三维',
  scene: '光照动画',
  native: '原生透传',
}

const pointData = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { name: '天安门', value: 90 }, geometry: { type: 'Point', coordinates: [116.397428, 39.90923] } },
    { type: 'Feature', properties: { name: '故宫', value: 72 }, geometry: { type: 'Point', coordinates: [116.403414, 39.924091] } },
    { type: 'Feature', properties: { name: '景山', value: 58 }, geometry: { type: 'Point', coordinates: [116.396764, 39.928274] } },
  ],
}

const lineData = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    properties: { name: '示例线路' },
    geometry: { type: 'LineString', coordinates: [[116.35, 39.89], [116.39, 39.92], [116.44, 39.9]] },
  }],
}

const polygonData = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    properties: { name: '示例区域', height: 1600 },
    geometry: { type: 'Polygon', coordinates: [[[116.36, 39.9], [116.38, 39.94], [116.42, 39.93], [116.41, 39.89], [116.36, 39.9]]] },
  }],
}

/** 生成 Loca 图层的完整 Vue 使用代码。 */
function createLocaCode(type: string, values: Record<string, any>, style: Record<string, any>, animate: boolean): string {
  return `<template>
  <div class="map-host">
    <BaseAmap @ready="handleMapReady" />
    <BaseLoca ref="locaRef" :map="map" @ready="handleLocaReady" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'
import BaseLoca from '@/components/BaseLoca/index.vue'

const map = ref()
const locaRef = ref<InstanceType<typeof BaseLoca>>()
const params = ${JSON.stringify(values, null, 2)}

/** 保存 BaseAmap 创建的原生地图实例。 */
function handleMapReady(value) {
  map.value = value.map
}

/** 创建 ${type} 并绑定 GeoJSON 数据与样式。 */
function handleLocaReady() {
  const source = locaRef.value?.createSource('GeoJSONSource', { data: params.data })
  const layer = locaRef.value?.createLayer('${type}', { zIndex: params.zIndex, opacity: params.opacity })
  if (!source || !layer) return
  locaRef.value?.setSource(layer, source)
  locaRef.value?.setStyle(layer, ${JSON.stringify(style, null, 2)})
  locaRef.value?.addLayer(layer)${animate ? '\n  locaRef.value?.startAnimation()' : ''}
}
<\/script>`
}

/** 创建通用 Loca 图层配置，统一处理数据源、样式、动画与资源清理。 */
function createLayerMethod(config: locaLayerConfig): mapMethodDefinition {
  return {
    key: config.key,
    label: config.label,
    category: config.category,
    fields: [
      ...config.fields,
      { key: 'opacity', label: '图层透明度', type: 'slider', min: 0, max: 1, step: 0.05 },
      { key: 'zIndex', label: '图层层级', type: 'number', min: 1, max: 200, step: 1 },
      { key: 'data', label: 'GeoJSON 数据', type: 'json' },
    ],
    defaults: config.defaults,
    /** 创建并添加当前配置对应的 Loca 图层。 */
    execute(context, values) {
      const source = context.loca.createSource('GeoJSONSource', { data: values.data })
      const layer = context.loca.createLayer(config.type, { zIndex: values.zIndex, opacity: values.opacity })
      context.loca.setSource(layer, source)
      context.loca.setStyle(layer, config.createStyle(values))
      context.loca.addLayer(layer)
      if (config.animate) context.loca.startAnimation()
      context.registerCleanup(() => context.loca.removeLayer(layer))
      return { layer: config.type, style: config.createStyle(values), features: values.data?.features?.length || 0 }
    },
    /** 清空当前 Loca 图层。 */
    clear(context) {
      context.loca?.clearLayers()
      context.loca?.stopAnimation()
    },
    /** 生成当前 Loca 图层的 Vue 调用代码。 */
    createCode(values) {
      return createLocaCode(config.type, values, config.createStyle(values), Boolean(config.animate))
    },
  }
}

/** Loca 2.0 的配置化方法目录。 */
export const locaMethods: mapMethodDefinition[] = [
  createLayerMethod({
    key: 'point-layer', label: '基础点 PointLayer', category: 'point', type: 'PointLayer',
    fields: [
      { key: 'color', label: '点颜色', type: 'color' },
      { key: 'radius', label: '点半径', type: 'slider', min: 2, max: 30, step: 1 },
      { key: 'borderColor', label: '描边颜色', type: 'color' },
    ],
    defaults: { color: '#168bff', radius: 12, borderColor: '#ffffff', opacity: 0.9, zIndex: 20, data: pointData },
    /** 生成基础点图层样式。 */
    createStyle: (values) => ({ radius: values.radius, color: values.color, borderWidth: 2, borderColor: values.borderColor }),
  }),
  createLayerMethod({
    key: 'scatter-layer', label: '呼吸散点 ScatterLayer', category: 'point', type: 'ScatterLayer', animate: true,
    fields: [
      { key: 'color', label: '散点颜色', type: 'color' },
      { key: 'size', label: '散点尺寸', type: 'slider', min: 4, max: 60, step: 1 },
      { key: 'duration', label: '动画时长', type: 'number', min: 200, max: 10000, step: 100 },
    ],
    defaults: { color: '#f04438', size: 28, duration: 1800, opacity: 0.85, zIndex: 25, data: pointData },
    /** 生成呼吸散点图层样式。 */
    createStyle: (values) => ({ size: values.size, color: values.color, duration: values.duration, animate: true }),
  }),
  createLayerMethod({
    key: 'icon-layer', label: '图标点 IconLayer', category: 'point', type: 'IconLayer',
    fields: [
      { key: 'icon', label: '图标地址', type: 'text' },
      { key: 'size', label: '图标尺寸', type: 'slider', min: 12, max: 80, step: 1 },
    ],
    defaults: { icon: 'https://a.amap.com/Loca/static/loca-v2/demos/images/traffic-control.png', size: 36, opacity: 1, zIndex: 30, data: pointData },
    /** 生成图标点图层样式。 */
    createStyle: (values) => ({ icon: values.icon, size: [values.size, values.size], rotation: 0 }),
  }),
  createLayerMethod({
    key: 'line-layer', label: '线路 LineLayer', category: 'line', type: 'LineLayer',
    fields: [
      { key: 'color', label: '线条颜色', type: 'color' },
      { key: 'lineWidth', label: '线条宽度', type: 'slider', min: 1, max: 20, step: 1 },
      { key: 'altitude', label: '海拔高度', type: 'number', min: 0, max: 10000, step: 100 },
    ],
    defaults: { color: '#168bff', lineWidth: 6, altitude: 0, opacity: 0.95, zIndex: 20, data: lineData },
    /** 生成普通线路图层样式。 */
    createStyle: (values) => ({ color: values.color, lineWidth: values.lineWidth, altitude: values.altitude }),
  }),
  createLayerMethod({
    key: 'pulse-line-layer', label: '脉冲线 PulseLineLayer', category: 'line', type: 'PulseLineLayer', animate: true,
    fields: [
      { key: 'headColor', label: '头部颜色', type: 'color' },
      { key: 'trailColor', label: '轨迹颜色', type: 'color' },
      { key: 'lineWidth', label: '线条宽度', type: 'slider', min: 1, max: 20, step: 1 },
      { key: 'duration', label: '动画时长', type: 'number', min: 200, max: 10000, step: 100 },
    ],
    defaults: { headColor: '#ffffff', trailColor: '#f04438', lineWidth: 8, duration: 2200, opacity: 1, zIndex: 28, data: lineData },
    /** 生成脉冲线图层样式。 */
    createStyle: (values) => ({ headColor: values.headColor, trailColor: values.trailColor, lineWidth: values.lineWidth, duration: values.duration, interval: 0.4 }),
  }),
  createLayerMethod({
    key: 'link-layer', label: '飞线 LinkLayer', category: 'line', type: 'LinkLayer', animate: true,
    fields: [
      { key: 'lineColor', label: '飞线颜色', type: 'color' },
      { key: 'height', label: '飞线高度', type: 'number', min: 100, max: 50000, step: 100 },
      { key: 'speed', label: '动画速度', type: 'slider', min: 0.1, max: 10, step: 0.1 },
    ],
    defaults: { lineColor: '#7a5af8', height: 6000, speed: 2, opacity: 0.9, zIndex: 26, data: lineData },
    /** 生成飞线图层样式。 */
    createStyle: (values) => ({ lineColors: [values.lineColor, '#ffffff'], height: values.height, speed: values.speed, lineWidth: 4 }),
  }),
  createLayerMethod({
    key: 'polygon-layer', label: '区域面 PolygonLayer', category: 'polygon', type: 'PolygonLayer',
    fields: [
      { key: 'topColor', label: '顶部颜色', type: 'color' },
      { key: 'sideColor', label: '侧面颜色', type: 'color' },
      { key: 'height', label: '区域高度', type: 'number', min: 0, max: 20000, step: 100 },
    ],
    defaults: { topColor: '#84caff', sideColor: '#1570ef', height: 800, opacity: 0.75, zIndex: 15, data: polygonData },
    /** 生成区域面图层样式。 */
    createStyle: (values) => ({ topColor: values.topColor, sideTopColor: values.sideColor, sideBottomColor: '#0b4a6f', height: values.height }),
  }),
  createLayerMethod({
    key: 'prism-layer', label: '3D 棱柱 PrismLayer', category: 'polygon', type: 'PrismLayer',
    fields: [
      { key: 'topColor', label: '顶部颜色', type: 'color' },
      { key: 'sideColor', label: '侧面颜色', type: 'color' },
      { key: 'height', label: '棱柱高度', type: 'number', min: 100, max: 50000, step: 100 },
    ],
    defaults: { topColor: '#fdb022', sideColor: '#f79009', height: 3000, opacity: 0.88, zIndex: 18, data: polygonData },
    /** 生成 3D 棱柱图层样式。 */
    createStyle: (values) => ({ topColor: values.topColor, sideTopColor: values.sideColor, sideBottomColor: '#7a2e0e', height: values.height, altitude: 0 }),
  }),
  {
    key: 'set-light',
    label: '场景光照',
    category: 'scene',
    fields: [
      { key: 'type', label: '光源类型', type: 'select', options: [
        { label: '环境光', value: 'ambLight' },
        { label: '平行光', value: 'dirLight' },
        { label: '点光源', value: 'pointLight' },
      ] },
      { key: 'color', label: '光源颜色', type: 'color' },
      { key: 'intensity', label: '光照强度', type: 'slider', min: 0, max: 5, step: 0.1 },
    ],
    defaults: { type: 'ambLight', color: '#ffffff', intensity: 1.2 },
    /** 配置场景光源。 */
    execute(context, values) {
      context.loca.setLight(values.type, { color: values.color, intensity: values.intensity })
      return values
    },
    /** 生成场景光照调用代码。 */
    createCode(values) {
      return createLocaCode('AmbientLight', { ...values, data: pointData, zIndex: 1, opacity: 1 }, { color: values.color, intensity: values.intensity }, false)
        .replace("createLayer('AmbientLight'", `setLight(params.type`)
    },
  },
  {
    key: 'animation-control',
    label: '动画控制',
    category: 'scene',
    fields: [{ key: 'action', label: '动画操作', type: 'select', options: [
      { label: '开始', value: 'start' },
      { label: '暂停', value: 'pause' },
      { label: '停止', value: 'stop' },
    ] }],
    defaults: { action: 'start' },
    /** 控制 Loca 动画循环。 */
    execute(context, values) {
      if (values.action === 'start') context.loca.startAnimation()
      if (values.action === 'pause') context.loca.pauseAnimation()
      if (values.action === 'stop') context.loca.stopAnimation()
      return values
    },
    /** 生成动画控制调用代码。 */
    createCode(values) {
      return `// BaseLoca 组件实例
/** 控制 Loca 动画循环。 */
function controlAnimation() {
  const action = '${values.action}'
  if (action === 'start') locaRef.value?.startAnimation()
  if (action === 'pause') locaRef.value?.pauseAnimation()
  if (action === 'stop') locaRef.value?.stopAnimation()
}`
    },
  },
  {
    key: 'native-create',
    label: '创建任意 Loca 对象',
    category: 'native',
    fields: [
      { key: 'type', label: '构造器名称', type: 'text', hint: '例如 ZMarkerLayer、LaserLayer、GeoJSONSource' },
      { key: 'options', label: '构造参数', type: 'json' },
    ],
    defaults: { type: 'PointLayer', options: { zIndex: 20, opacity: 1 } },
    /** 按名称调用 Loca 任意公开构造器。 */
    execute(context, values) {
      const instance = context.loca.create(values.type, values.options)
      return { type: values.type, constructor: instance?.constructor?.name || values.type }
    },
    /** 生成 Loca 原生构造器调用代码。 */
    createCode(values) {
      return `// BaseLoca 组件实例
const params = ${JSON.stringify(values, null, 2)}

/** 创建未单独封装的 Loca 原生对象。 */
function createNativeLocaObject() {
  return locaRef.value?.create(params.type, params.options)
}`
    },
  },
]
