<template>
  <ExampleBlock title="BaseLoca" tag="Loca 2.0 配置化可视化" :code="overviewCode">
    <MapMethodPlayground
      :methods="locaMethods"
      :category-labels="locaCategoryLabels"
      :amap="amapRef"
      :loca="locaRef"
      :ready="mapReady && locaReady"
    >
      <template #map>
        <div class="loca-map-host">
          <BaseAmap
            ref="amapRef"
            height="100%"
            view-mode="3D"
            :zoom="11"
            :pitch="48"
            @ready="handleMapReady"
            @error="handleMapError"
          />
          <BaseLoca
            v-if="mapInstance"
            ref="locaRef"
            :map="mapInstance"
            @ready="handleLocaReady"
            @error="handleLocaError"
          />
        </div>
      </template>
    </MapMethodPlayground>
  </ExampleBlock>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'
import BaseLoca from '@/components/BaseLoca/index.vue'
import ExampleBlock from '../ExampleBlock.vue'
import MapMethodPlayground from '../components/MapMethodPlayground.vue'
import { locaCategoryLabels, locaMethods } from '../amap/locaMethods'

const amapRef = ref<InstanceType<typeof BaseAmap>>()
const locaRef = ref<InstanceType<typeof BaseLoca>>()
const mapInstance = ref<any>(null)
const mapReady = ref(false)
const locaReady = ref(false)

/** 保存 BaseAmap 创建的地图实例并允许 Loca 初始化。 */
function handleMapReady(value: { map: any }): void {
  mapInstance.value = value.map
  mapReady.value = true
}

/** 标记 Loca SDK 与容器已经就绪。 */
function handleLocaReady(): void {
  locaReady.value = true
}

/** 地图加载失败时禁用方法执行。 */
function handleMapError(): void {
  mapReady.value = false
}

/** Loca 加载失败时禁用方法执行。 */
function handleLocaError(): void {
  locaReady.value = false
}

const overviewCode = `<template>
  <BaseAmap @ready="handleMapReady" />
  <BaseLoca ref="locaRef" :map="map" @ready="handleLocaReady" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'
import BaseLoca from '@/components/BaseLoca/index.vue'

const map = ref()
const locaRef = ref<InstanceType<typeof BaseLoca>>()

/** 保存 BaseAmap 创建的原生地图实例。 */
function handleMapReady(value) {
  map.value = value.map
}

/** 创建可视化图层并绑定数据。 */
function handleLocaReady() {
  const source = locaRef.value?.createSource('GeoJSONSource', { data: geoJson })
  const layer = locaRef.value?.createLayer('PointLayer')
  if (!source || !layer) return
  locaRef.value?.setSource(layer, source)
  locaRef.value?.setStyle(layer, { color: '#168bff', radius: 12 })
  locaRef.value?.addLayer(layer)
}
<\/script>`
</script>

<style lang="scss" scoped>
.loca-map-host {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 520px;
}

@media (max-width: 767px) {
  .loca-map-host {
    min-height: 360px;
  }
}
</style>
