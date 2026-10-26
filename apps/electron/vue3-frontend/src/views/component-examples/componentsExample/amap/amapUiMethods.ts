import type { mapMethodContext, mapMethodDefinition } from './types'

/** AMapUI 方法分类名称。 */
export const amapUiCategoryLabels: Record<string, string> = {
  path: '轨迹与海量点',
  district: '行政区',
  picker: '位置与地点',
  overlay: '标记与窗体',
  native: '原生模块',
}

/** 生成 AMapUI 模块的完整 Vue 调用代码。 */
function createAmapUiCode(moduleName: string, description: string, values: Record<string, any>, body: string): string {
  return `<template>
  <BaseAmap @ready="handleMapReady" />
  <BaseAmapUi ref="amapUiRef" :map="map" @ready="handleAmapUiReady" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'
import BaseAmapUi from '@/components/BaseAmapUi/index.vue'

const map = ref()
const amapUiRef = ref<InstanceType<typeof BaseAmapUi>>()
const params = ${JSON.stringify(values, null, 2)}

/** 保存 BaseAmap 创建的原生地图实例。 */
function handleMapReady(value) {
  map.value = value.map
}

/** ${description} */
async function handleAmapUiReady() {
  const Module = await amapUiRef.value?.loadModule('${moduleName}')
  if (!Module) return
  ${body}
}
<\/script>`
}

/** 清理当前方法登记的所有 AMapUI 实例。 */
function clearInstances(context: mapMethodContext): Promise<void> | void {
  return context.amapUi?.clearInstances()
}

/** AMapUI 的配置化方法目录。 */
export const amapUiMethods: mapMethodDefinition[] = [
  {
    key: 'path-simplifier',
    label: '轨迹巡航 PathSimplifier',
    category: 'path',
    fields: [
      { key: 'name', label: '轨迹名称', type: 'text' },
      { key: 'path', label: '轨迹坐标', type: 'coordinates' },
      { key: 'lineColor', label: '轨迹颜色', type: 'color' },
      { key: 'speed', label: '巡航速度', type: 'number', min: 100, max: 200000, step: 100 },
      { key: 'loop', label: '循环巡航', type: 'boolean' },
    ],
    defaults: { name: '北京示例轨迹', path: [[116.35, 39.89], [116.39, 39.92], [116.44, 39.9]], lineColor: '#168bff', speed: 8000, loop: true },
    /** 创建轨迹组件并启动巡航器。 */
    async execute(context, values) {
      const PathSimplifier = await context.amapUi.loadModule('misc/PathSimplifier')
      if (PathSimplifier.supportCanvas === false) throw new Error('当前浏览器不支持 PathSimplifier')
      const instance = new PathSimplifier({
        map: context.amap.getMap(),
        zIndex: 100,
        getPath: (item: any) => item.path,
        getHoverTitle: (item: any) => item.name,
        renderOptions: { pathLineStyle: { strokeStyle: values.lineColor, lineWidth: 6 } },
      })
      instance.setData([{ name: values.name, path: values.path }])
      const navigator = instance.createPathNavigator(0, { loop: values.loop, speed: values.speed })
      navigator.start()
      context.amapUi.registerInstance(instance, () => navigator.stop())
      return { module: 'PathSimplifier', name: values.name, points: values.path.length, speed: values.speed }
    },
    clear: clearInstances,
    /** 生成轨迹巡航调用代码。 */
    createCode(values) {
      return createAmapUiCode('misc/PathSimplifier', '创建轨迹并启动巡航。', values, `const pathSimplifier = new Module({
    map: map.value,
    getPath: item => item.path,
    getHoverTitle: item => item.name,
    renderOptions: { pathLineStyle: { strokeStyle: params.lineColor, lineWidth: 6 } },
  })
  pathSimplifier.setData([{ name: params.name, path: params.path }])
  const navigator = pathSimplifier.createPathNavigator(0, { loop: params.loop, speed: params.speed })
  navigator.start()
  amapUiRef.value?.registerInstance(pathSimplifier, () => navigator.stop())`)
    },
  },
  {
    key: 'point-simplifier',
    label: '海量点 PointSimplifier',
    category: 'path',
    fields: [
      { key: 'points', label: '点数据', type: 'json' },
      { key: 'pointColor', label: '点颜色', type: 'color' },
      { key: 'pointSize', label: '点尺寸', type: 'slider', min: 4, max: 40, step: 1 },
    ],
    defaults: {
      points: [
        { name: '天安门', position: [116.397428, 39.90923] },
        { name: '故宫', position: [116.403414, 39.924091] },
        { name: '景山', position: [116.396764, 39.928274] },
      ],
      pointColor: '#f04438',
      pointSize: 16,
    },
    /** 创建海量点渲染实例并设置数据。 */
    async execute(context, values) {
      const PointSimplifier = await context.amapUi.loadModule('misc/PointSimplifier')
      if (PointSimplifier.supportCanvas === false) throw new Error('当前浏览器不支持 PointSimplifier')
      const instance = new PointSimplifier({
        map: context.amap.getMap(),
        getPosition: (item: any) => item.position,
        getHoverTitle: (item: any) => item.name,
        renderConstructor: PointSimplifier.Render.Canvas.GroupStyleRender,
        renderOptions: { pointStyle: { fillStyle: values.pointColor, width: values.pointSize, height: values.pointSize } },
      })
      instance.setData(values.points)
      context.amapUi.registerInstance(instance)
      return { module: 'PointSimplifier', count: values.points.length }
    },
    clear: clearInstances,
    /** 生成海量点调用代码。 */
    createCode(values) {
      return createAmapUiCode('misc/PointSimplifier', '创建海量点渲染实例。', values, `const pointSimplifier = new Module({
    map: map.value,
    getPosition: item => item.position,
    getHoverTitle: item => item.name,
    renderConstructor: Module.Render.Canvas.GroupStyleRender,
    renderOptions: { pointStyle: { fillStyle: params.pointColor, width: params.pointSize, height: params.pointSize } },
  })
  pointSimplifier.setData(params.points)
  amapUiRef.value?.registerInstance(pointSimplifier)`)
    },
  },
  {
    key: 'district-explorer',
    label: '行政区 DistrictExplorer',
    category: 'district',
    fields: [
      { key: 'adcode', label: '行政区编码', type: 'number', min: 100000, max: 999999, step: 1 },
      { key: 'strokeColor', label: '边界颜色', type: 'color' },
      { key: 'fillColor', label: '区域颜色', type: 'color' },
      { key: 'fillOpacity', label: '填充透明度', type: 'slider', min: 0, max: 1, step: 0.05 },
    ],
    defaults: { adcode: 110000, strokeColor: '#168bff', fillColor: '#84caff', fillOpacity: 0.42 },
    /** 加载行政区节点并渲染父级与子级边界。 */
    async execute(context, values) {
      const DistrictExplorer = await context.amapUi.loadModule('geo/DistrictExplorer')
      const instance = new DistrictExplorer({ map: context.amap.getMap(), eventSupport: true })
      context.amapUi.registerInstance(instance, () => instance.clearFeaturePolygons?.())
      await new Promise<void>((resolve, reject) => {
        instance.loadAreaNode(values.adcode, (error: any, areaNode: any) => {
          if (error || !areaNode) {
            reject(new Error(error?.message || '行政区数据加载失败'))
            return
          }
          const style = { strokeColor: values.strokeColor, fillColor: values.fillColor, fillOpacity: values.fillOpacity }
          instance.renderParentFeature(areaNode, style)
          instance.renderSubFeatures(areaNode, style)
          resolve()
        })
      })
      return { module: 'DistrictExplorer', adcode: values.adcode }
    },
    clear: clearInstances,
    /** 生成行政区浏览调用代码。 */
    createCode(values) {
      return createAmapUiCode('geo/DistrictExplorer', '加载并渲染行政区边界。', values, `const explorer = new Module({ map: map.value, eventSupport: true })
  explorer.loadAreaNode(params.adcode, (error, areaNode) => {
    if (error || !areaNode) return
    const style = { strokeColor: params.strokeColor, fillColor: params.fillColor, fillOpacity: params.fillOpacity }
    explorer.renderParentFeature(areaNode, style)
    explorer.renderSubFeatures(areaNode, style)
  })
  amapUiRef.value?.registerInstance(explorer, () => explorer.clearFeaturePolygons())`)
    },
  },
  {
    key: 'position-picker',
    label: '位置选择 PositionPicker',
    category: 'picker',
    fields: [
      { key: 'mode', label: '选址模式', type: 'select', options: [
        { label: '拖拽地图', value: 'dragMap' },
        { label: '拖拽标记', value: 'dragMarker' },
      ] },
      { key: 'position', label: '初始坐标', type: 'coordinate', step: 0.000001 },
    ],
    defaults: { mode: 'dragMap', position: [116.397428, 39.90923] },
    /** 启动可交互的位置选择器。 */
    async execute(context, values) {
      const PositionPicker = await context.amapUi.loadModule('misc/PositionPicker')
      const picker = new PositionPicker({ mode: values.mode, map: context.amap.getMap() })
      picker.start(values.position)
      context.amapUi.registerInstance(picker, () => picker.stop())
      return { module: 'PositionPicker', mode: values.mode, message: '拖动地图或标记选择位置' }
    },
    clear: clearInstances,
    /** 生成位置选择器调用代码。 */
    createCode(values) {
      return createAmapUiCode('misc/PositionPicker', '启动地图位置选择器。', values, `const picker = new Module({ mode: params.mode, map: map.value })
  picker.on('success', result => console.log(result))
  picker.start(params.position)
  amapUiRef.value?.registerInstance(picker, () => picker.stop())`)
    },
  },
  {
    key: 'poi-picker',
    label: '地点选择 PoiPicker',
    category: 'picker',
    fields: [
      { key: 'keyword', label: '搜索关键词', type: 'text' },
      { key: 'city', label: '搜索城市', type: 'text' },
    ],
    defaults: { keyword: '天安门', city: '北京市' },
    /** 创建临时输入框并启动地点选择模块。 */
    async execute(context, values) {
      const PoiPicker = await context.amapUi.loadModule('misc/PoiPicker')
      const input = document.createElement('input')
      input.id = `amap-ui-poi-${Date.now()}`
      input.value = values.keyword
      input.style.position = 'fixed'
      input.style.left = '-10000px'
      document.body.appendChild(input)
      const picker = new PoiPicker({ input: input.id, city: values.city })
      const handlePicked = (result: any) => context.reportResult({
        name: result?.item?.name || result?.name,
        position: result?.item?.location || result?.location,
      })
      picker.on?.('poiPicked', handlePicked)
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error('PoiPicker 初始化超时')), 15000)
        picker.onCityReady(() => {
          window.clearTimeout(timer)
          picker.searchByKeyword(values.keyword)
          resolve()
        })
      })
      context.amapUi.registerInstance(picker, () => {
        picker.off?.('poiPicked', handlePicked)
        picker.clearSearchResults?.()
        input.remove()
      })
      return { module: 'PoiPicker', keyword: values.keyword, city: values.city }
    },
    clear: clearInstances,
    /** 生成地点选择调用代码。 */
    createCode(values) {
      return createAmapUiCode('misc/PoiPicker', '绑定输入框并启动地点选择。', values, `const picker = new Module({ input: 'poi-input', city: params.city })
  picker.on('poiPicked', result => console.log(result))
  picker.searchByKeyword(params.keyword)
  amapUiRef.value?.registerInstance(picker, () => picker.clearSearchResults())`)
    },
  },
  {
    key: 'simple-marker',
    label: '简单标记 SimpleMarker',
    category: 'overlay',
    fields: [
      { key: 'position', label: '标记坐标', type: 'coordinate', step: 0.000001 },
      { key: 'label', label: '标记文字', type: 'text' },
      { key: 'color', label: '图标颜色', type: 'select', options: [
        { label: '蓝色', value: 'blue' },
        { label: '红色', value: 'red' },
        { label: '绿色', value: 'green' },
        { label: '紫色', value: 'purple' },
      ] },
    ],
    defaults: { position: [116.397428, 39.90923], label: 'A', color: 'blue' },
    /** 创建 AMapUI 简单标记。 */
    async execute(context, values) {
      const SimpleMarker = await context.amapUi.loadModule('overlay/SimpleMarker')
      const marker = new SimpleMarker({ map: context.amap.getMap(), position: values.position, iconLabel: values.label, iconStyle: values.color })
      context.amapUi.registerInstance(marker, () => marker.setMap?.(null))
      return { module: 'SimpleMarker', ...values }
    },
    clear: clearInstances,
    /** 生成简单标记调用代码。 */
    createCode(values) {
      return createAmapUiCode('overlay/SimpleMarker', '创建可配置简单标记。', values, `const marker = new Module({
    map: map.value,
    position: params.position,
    iconLabel: params.label,
    iconStyle: params.color,
  })
  amapUiRef.value?.registerInstance(marker, () => marker.setMap(null))`)
    },
  },
  {
    key: 'simple-info-window',
    label: '信息窗 SimpleInfoWindow',
    category: 'overlay',
    fields: [
      { key: 'position', label: '窗体坐标', type: 'coordinate', step: 0.000001 },
      { key: 'title', label: '窗体标题', type: 'text' },
      { key: 'body', label: '窗体内容', type: 'text' },
    ],
    defaults: { position: [116.397428, 39.90923], title: '天安门', body: 'AMapUI 信息窗体示例' },
    /** 创建并打开 AMapUI 信息窗体。 */
    async execute(context, values) {
      const SimpleInfoWindow = await context.amapUi.loadModule('overlay/SimpleInfoWindow')
      const infoWindow = new SimpleInfoWindow({ infoTitle: `<strong>${values.title}</strong>`, infoBody: values.body, offset: [0, -24] })
      infoWindow.open(context.amap.getMap(), values.position)
      context.amapUi.registerInstance(infoWindow, () => infoWindow.close?.())
      return { module: 'SimpleInfoWindow', ...values }
    },
    clear: clearInstances,
    /** 生成信息窗体调用代码。 */
    createCode(values) {
      return createAmapUiCode('overlay/SimpleInfoWindow', '创建并打开简单信息窗体。', values, `const infoWindow = new Module({ infoTitle: params.title, infoBody: params.body })
  infoWindow.open(map.value, params.position)
  amapUiRef.value?.registerInstance(infoWindow, () => infoWindow.close())`)
    },
  },
  {
    key: 'native-module',
    label: '加载任意 AMapUI 模块',
    category: 'native',
    fields: [{ key: 'module', label: '模块名称', type: 'text', hint: '例如 misc/PathSimplifier、overlay/SimpleMarker' }],
    defaults: { module: 'misc/PathSimplifier' },
    /** 加载任意 AMapUI 公开模块。 */
    async execute(context, values) {
      const module = await context.amapUi.loadModule(values.module)
      return { module: values.module, type: typeof module, name: module?.name || 'anonymous' }
    },
    /** 生成 AMapUI 原生模块加载代码。 */
    createCode(values) {
      return `// BaseAmapUi 组件实例
const moduleName = '${values.module}'

/** 加载未单独封装的 AMapUI 模块。 */
async function loadNativeModule() {
  return amapUiRef.value?.loadModule(moduleName)
}`
    },
  },
]
