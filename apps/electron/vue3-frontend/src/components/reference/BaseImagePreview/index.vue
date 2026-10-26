<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="500px"
    class="base-image-preview-dialog"
    destroy-on-close
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @closed="handleClosed"
  >
    <div class="image-preview-wrap">
      <div v-if="loading" class="preview-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>图片加载中...</span>
      </div>
      <img :src="imageUrl" :alt="title" @load="handleImageLoad" @error="handleImageError" />
    </div>
    <template #footer>
      <BaseButton @click="close">关闭</BaseButton>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import BaseButton from '@/components/BaseButton/index.vue'

const visible = ref(false)
const imageUrl = ref('')
const title = ref('查看图片')
const loading = ref(false)

/** 打开图片预览弹窗。 */
function open(url: string, dialogTitle = '查看图片'): void {
  imageUrl.value = url
  title.value = dialogTitle
  loading.value = Boolean(url)
  visible.value = true
}

/** 关闭图片预览弹窗。 */
function close(): void {
  visible.value = false
}

/** 弹窗完全关闭后卸载图片，保证相同地址可以重新触发加载。 */
function handleClosed(): void {
  imageUrl.value = ''
  loading.value = false
}

/** 图片加载完成后关闭加载提示。 */
function handleImageLoad(): void {
  loading.value = false
}

/** 图片加载失败后展示错误提示。 */
function handleImageError(): void {
  loading.value = false
  ElMessage.warning('图片加载失败')
}

defineExpose({ open, close })
</script>

<style scoped lang="scss">
.image-preview-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 500px;
  overflow: auto;
  background: #f5f7fa;
}

.image-preview-wrap img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.preview-loading {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #409eff;
  font-size: 14px;
  background: rgb(255 255 255 / 86%);
}

.preview-loading .el-icon {
  margin-bottom: 8px;
  font-size: 28px;
}

@media (max-width: 768px) {
  .image-preview-wrap {
    height: 62vh;
  }
}
</style>

<style lang="scss">
@media (max-width: 768px) {
  .base-image-preview-dialog {
    width: calc(100vw - 24px) !important;
    margin-top: 6vh !important;
  }
}
</style>
