<template>
  <ExampleBlock title="BaseAmapUi" tag="AMapUI 配置化高级组件" :code="overviewCode">
    <MapMethodPlayground
      :methods="amapUiMethods"
      :category-labels="amapUiCategoryLabels"
      :amap="amapRef"
      :amap-ui="amapUiRef"
      :ready="mapReady && amapUiReady"
    >
      <template #map>
        <div class="amap-ui-map-host">
          <BaseAmap
            ref="amapRef"
            height="100%"
            :zoom="12"
            @ready="handleMapReady"
            @error="handleMapError"
          />
          <BaseAmapUi
            v-if="mapInstance"
            ref="amapUiRef"
            :map="mapInstance"
            @ready="handleAmapUiReady"
            @error="handleAmapUiError"
          />
        </div>
      </template>
    </MapMethodPlayground>
  </ExampleBlock>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'
import BaseAmapUi from '@/components/BaseAmapUi/index.vue'
import ExampleBlock from '../ExampleBlock.vue'
import MapMethodPlayground from '../components/MapMethodPlayground.vue'
import { amapUiCategoryLabels, amapUiMethods } from '../amap/amapUiMethods'

const amapRef = ref<InstanceType<typeof BaseAmap>>()
const amapUiRef = ref<InstanceType<typeof BaseAmapUi>>()
const mapInstance = ref<any>(null)
const mapReady = ref(false)
const amapUiReady = ref(false)

/** 保存 BaseAmap 创建的地图实例并允许 AMapUI 初始化。 */
function handleMapReady(value: { map: any }): void {
  mapInstance.value = value.map
  mapReady.value = true
}

/** 标记 AMapUI SDK 已经就绪。 */
function handleAmapUiReady(): void {
  amapUiReady.value = true
}

/** 地图加载失败时禁用方法执行。 */
function handleMapError(): void {
  mapReady.value = false
}

/** AMapUI 加载失败时禁用方法执行。 */
function handleAmapUiError(): void {
  amapUiReady.value = false
}

const overviewCode = `<template>
  <BaseAmap @ready="handleMapReady" />
  <BaseAmapUi ref="amapUiRef" :map="map" @ready="handleAmapUiReady" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'
import BaseAmapUi from '@/components/BaseAmapUi/index.vue'

const map = ref()
const amapUiRef = ref<InstanceType<typeof BaseAmapUi>>()

/** 保存 BaseAmap 创建的原生地图实例。 */
function handleMapReady(value) {
  map.value = value.map
}

/** 加载并使用任意 AMapUI 官方模块。 */
async function handleAmapUiReady() {
  const PathSimplifier = await amapUiRef.value?.loadModule('misc/PathSimplifier')
  if (!PathSimplifier) return
  const instance = new PathSimplifier({ map: map.value, getPath: item => item.path })
  amapUiRef.value?.registerInstance(instance)
}
<\/script>`
</script>

<style lang="scss" scoped>
.amap-ui-map-host {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 520px;
}

@media (max-width: 767px) {
  .amap-ui-map-host {
    min-height: 360px;
  }
}
</style>
