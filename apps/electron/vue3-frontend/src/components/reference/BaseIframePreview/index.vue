<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="70%"
    class="base-iframe-preview-dialog"
    destroy-on-close
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @closed="handleClosed"
  >
    <div class="iframe-preview-wrap">
      <div v-if="loading" class="preview-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>文件加载中...</span>
      </div>
      <iframe :src="fileUrl" title="文件预览" frameborder="0" @load="handleIframeLoad"></iframe>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Loading } from '@element-plus/icons-vue'

const visible = ref(false)
const fileUrl = ref('')
const title = ref('查看文件')
const loading = ref(false)

/** 打开 iframe 文件预览弹窗。 */
function open(url: string, dialogTitle = '查看文件'): void {
  fileUrl.value = url
  title.value = dialogTitle
  loading.value = Boolean(url)
  visible.value = true
}

/** 关闭 iframe 文件预览弹窗。 */
function close(): void {
  visible.value = false
}

/** 弹窗完全关闭后卸载 iframe，保证相同地址可以重新触发加载。 */
function handleClosed(): void {
  fileUrl.value = ''
  loading.value = false
}

/** iframe 内容加载完成后关闭加载提示。 */
function handleIframeLoad(): void {
  loading.value = false
}

defineExpose({ open, close })
</script>

<style scoped lang="scss">
.iframe-preview-wrap {
  position: relative;
  width: 100%;
  height: min(740px, 76vh);
}

.iframe-preview-wrap iframe {
  display: block;
  width: 100%;
  height: 100%;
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
  background: #fff;
}

.preview-loading .el-icon {
  margin-bottom: 8px;
  font-size: 28px;
}
</style>

<style lang="scss">
@media (max-width: 768px) {
  .base-iframe-preview-dialog {
    width: calc(100vw - 24px) !important;
    margin-top: 6vh !important;
  }
}
</style>
