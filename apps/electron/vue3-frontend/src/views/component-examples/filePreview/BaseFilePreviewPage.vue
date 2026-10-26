<template>
  <main class="file-preview-page">
    <BaseFilePreview
      :src="previewSource"
      :file-name="fileName"
      :mime-type="mimeType"
      show-back
      @back="handleBack"
    />
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseFilePreview from '@/components/BaseFilePreview/index.vue'

const route = useRoute()
const router = useRouter()

/** 获取路由传入的文件地址。 */
const previewSource = computed(() => String(route.query.src || ''))

/** 获取路由文件名称，未传名称时使用地址中的末级文件名。 */
const fileName = computed(() => {
  const routeFileName = String(route.query.fileName || '')
  if (routeFileName) return routeFileName
  return previewSource.value.split('?')[0].split('/').pop() || ''
})

/** 获取路由传入的文件 MIME 类型。 */
const mimeType = computed(() => String(route.query.mimeType || ''))

/** 返回上一个页面，没有历史记录时回到组件示例页。 */
function handleBack(): void {
  if (window.history.length > 1) {
    router.back()
    return
  }
  router.replace('/test')
}
</script>

<style scoped lang="scss">
.file-preview-page {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}
</style>
