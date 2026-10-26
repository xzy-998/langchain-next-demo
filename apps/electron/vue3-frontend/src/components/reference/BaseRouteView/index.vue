<template>
  <RouterView v-slot="{ Component, route }">
    <KeepAlive>
      <component
        v-if="getRouteKeepAlive(route, viewDepth)"
        :is="Component"
        :key="routeKey(route)"
      />
    </KeepAlive>
    <component
      v-if="!getRouteKeepAlive(route, viewDepth)"
      :is="Component"
      :key="routeKey(route)"
    />
  </RouterView>
</template>

<script setup name="baseRouteView">
import { inject } from 'vue'
import { viewDepthKey } from 'vue-router'
import { getRouteKeepAlive } from '@/utils/useRouteCache.js'

const viewDepth = inject(viewDepthKey, 0)

/** 为当前路由页面生成稳定的缓存键。 */
function routeKey(route) {
  return route.name || route.fullPath
}
</script>
