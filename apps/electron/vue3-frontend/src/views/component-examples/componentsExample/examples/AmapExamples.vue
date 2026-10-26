<template>
  <ExampleBlock title="BaseAmap" tag="JS API 2.0 配置化方法演示" :code="overviewCode">
    <MapMethodPlayground
      :methods="amapMethods"
      :category-labels="amapCategoryLabels"
      :amap="amapRef"
      :ready="mapReady"
    >
      <template #map>
        <BaseAmap
          ref="amapRef"
          height="clamp(360px, 58vh, 620px)"
          view-mode="3D"
          :zoom="12"
          @ready="handleReady"
          @error="handleError"
        />
      </template>
    </MapMethodPlayground>
  </ExampleBlock>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'
import ExampleBlock from '../ExampleBlock.vue'
import MapMethodPlayground from '../components/MapMethodPlayground.vue'
import { amapCategoryLabels, amapMethods } from '../amap/amapMethods'

const amapRef = ref<InstanceType<typeof BaseAmap>>()
const mapReady = ref(false)

/** 标记高德地图 SDK 与地图实例已经就绪。 */
function handleReady(): void {
  mapReady.value = true
}

/** 地图加载失败时同步禁用方法执行。 */
function handleError(): void {
  mapReady.value = false
}

const overviewCode = `<template>
  <BaseAmap ref="amapRef" @ready="handleReady" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import BaseAmap from '@/components/BaseAmap/index.vue'

const amapRef = ref<InstanceType<typeof BaseAmap>>()

/** 地图就绪后可以调用具名方法或原生透传入口。 */
function handleReady() {
  amapRef.value?.setZoomAndCenter(13, [116.397428, 39.90923])
  const marker = amapRef.value?.create('Marker', {
    position: [116.397428, 39.90923],
  })
  if (marker) amapRef.value?.addOverlay(marker)
}
<\/script>`
</script>
