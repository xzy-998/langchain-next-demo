<template>
  <div class="image-upload-wrapper">
    <div class="image-upload-wrap">
      <!-- 已上传图片单独展示，避免上传组件内部列表影响后续选择。 -->
      <div class="image-file-list">
        <div v-for="(item, index) in uploadedFileList" :key="getFileKey(item, index)" class="image-file-card">
          <img v-if="getImageUrl(item)" class="image-file-thumbnail" :src="getImageUrl(item)" alt="上传图片" />
          <div v-else class="image-file-placeholder">
            <el-icon>
              <Picture />
            </el-icon>
          </div>
          <span class="image-file-actions">
            <span class="image-file-actions-inner">
              <el-icon :size="24" @click="handlePictureCardPreview(item)">
                <ZoomIn />
              </el-icon>
              <el-icon v-if="props.downloadShow || mobileType" :size="24" @click="handleDownload(item)">
                <Download />
              </el-icon>
              <el-icon v-if="!props.disabled && props.deleteShow" :size="24" @click="handleRemove(index)">
                <Delete />
              </el-icon>
            </span>
          </span>
        </div>
      </div>

      <el-upload
        ref="uploadRef"
        v-model:file-list="tempFileList"
        :accept="acceptValue"
        :auto-upload="props.autoUpload"
        :before-upload="beforeUpload"
        :class="{ 'upload-none': props.disabled || uploadLimitFull }"
        :disabled="props.disabled"
        :http-request="customHttpRequest"
        :limit="uploadRequestLimit"
        :on-exceed="handleExceed"
        :show-file-list="false"
        list-type="picture-card"
      >
        <el-icon>
          <Plus />
        </el-icon>
        <template #tip>
          <div class="el-upload__tip">{{ props.uploadTip }}</div>
        </template>
      </el-upload>
    </div>

    <!-- 上传中的文件独立展示，支持取消当前请求。 -->
    <div v-if="uploadingFiles.length" class="uploading-list">
      <div v-for="file in uploadingFiles" :key="file.uid" class="uploading-item">
        <el-icon>
          <UploadFilled />
        </el-icon>
        <span class="uploading-name">{{ file.name }}</span>
        <div class="uploading-actions">
          <el-progress :percentage="file.percentage" :width="40" type="circle" />
          <BaseButton class="cancel-upload-btn" type="danger" size="small" circle title="取消上传" @click="handleCancelUpload(file)">
            <el-icon>
              <Close />
            </el-icon>
          </BaseButton>
        </div>
      </div>
    </div>

    <BaseDialog v-model="dialogVisible" title="查看图片">
      <img class="preview-image" :src="dialogImageUrl" alt="预览图片" />
      <template #footer></template>
    </BaseDialog>
  </div>
</template>

<script setup lang="ts" name="BaseDemoUploadFileImage">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Close, Delete, Download, Picture, Plus, UploadFilled, ZoomIn } from '@element-plus/icons-vue'
import { ElMessage, type UploadProgressEvent, type UploadRawFile, type UploadRequestOptions, type UploadUserFile } from 'element-plus'
import axios, { type Canceler } from 'axios'
import download from 'downloadjs'
import { downloadFile, getFilePreviewUrl, uploadFile } from '@/api/common'
import { useAppStore } from '@/stores/app'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseDialog from '@/components/BaseDialog/index.vue'

interface IImageFile {
  fileId?: string | number
  fileName: string
  fileOriginName: string
  fileUrl?: string
  name?: string
  url?: string
  raw?: File
  uploadTime?: string
  uploadUser?: string
}

interface IUploadingFile {
  uid: number
  name: string
  percentage: number
}

interface IFormRuleValid {
  ref?: { clearValidate: (props?: string[]) => void }
  path?: string
  index?: number
  key?: string
}

interface IProps {
  modelValue?: IImageFile[] | IImageFile | null
  autoUpload?: boolean
  disabled?: boolean
  limit?: number | false
  downloadShow?: boolean
  deleteShow?: boolean
  acceptList?: string[] | false
  uploadTip?: string
  uploadMax?: number | false
  formRuleValid?: IFormRuleValid
  action?: string
}

const props = withDefaults(defineProps<IProps>(), {
  modelValue: () => [],
  autoUpload: true,
  disabled: false,
  limit: 10000000,
  downloadShow: true,
  deleteShow: true,
  acceptList: () => ['.jpg', '.jpeg', '.png'],
  uploadTip: '支持扩展名：.jpg .jpeg .png，不超过3M',
  uploadMax: 3,
  formRuleValid: () => ({}),
  action: '/api/tender/upload',
})

const emit = defineEmits<{
  (event: 'update:modelValue', value: IImageFile[]): void
  (event: 'updatePage', value: IImageFile[]): void
  (event: 'clearValid'): void
}>()

const appStore = useAppStore()
const uploadRef = ref()
const tempFileList = ref<UploadUserFile[]>([])
const uploadedFileList = ref<IImageFile[]>([])
const uploadingFiles = ref<IUploadingFile[]>([])
const cancelRequests = ref(new Map<number, Canceler>())
const previewUrlMap = ref<Record<string, string>>({})
const localPreviewUrls = ref<string[]>([])
const dialogImageUrl = ref('')
const dialogVisible = ref(false)

/** 判断当前浏览器是否为移动端。 */
const mobileType = computed(() => /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent))

/** 组装上传组件接受的图片扩展名。 */
const acceptValue = computed(() => {
  if (props.acceptList === false) return undefined
  return [...props.acceptList, ...props.acceptList.map((item) => item.toUpperCase())].join(',')
})

/** 判断图片数量是否达到业务上限。 */
const uploadLimitFull = computed(() => props.limit !== false && uploadedFileList.value.length >= props.limit)

/** 将业务数量限制转换为上传组件支持的数量。 */
const uploadRequestLimit = computed(() => props.limit === false ? undefined : props.limit)

/** 标准化外部传入的图片文件。 */
function normalizeFile(file: IImageFile): IImageFile {
  return {
    ...file,
    name: file.fileOriginName || file.name || file.fileName,
    fileOriginName: file.fileOriginName || file.name || file.fileName,
    fileUrl: file.fileUrl || file.url,
  }
}

watch(() => props.modelValue, (value) => {
  const fileList = value ? (Array.isArray(value) ? value : [value]) : []
  uploadedFileList.value = fileList.map(normalizeFile)
  tempFileList.value = []
  loadPreviewUrlList(uploadedFileList.value)
}, { immediate: true, deep: true })

/** 格式化图片上传时间。 */
function formatUploadTime(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** 获取当前上传用户名称。 */
function getUploadUser(): string {
  return appStore.userInfo.name || appStore.userInfo.username || ''
}

/** 生成图片文件稳定键值。 */
function getFileKey(file: IImageFile, index: number | string = ''): string {
  return String(file.fileName || file.fileUrl || file.url || `${file.fileOriginName || file.name || 'image'}-${index}`)
}

/** 从后台获取指定图片的在线预览地址。 */
async function loadPreviewUrl(file: IImageFile, index: number | string = ''): Promise<void> {
  const key = getFileKey(file, index)
  if (!file.fileName || previewUrlMap.value[key]) return
  try {
    const response = await getFilePreviewUrl(file.fileName)
    if (response.data) previewUrlMap.value = { ...previewUrlMap.value, [key]: response.data }
  } catch {
    // 外部回显图片可能只有本地地址，预览接口失败时保留原地址展示。
  }
}

/** 批量加载图片在线预览地址。 */
function loadPreviewUrlList(fileList: IImageFile[]): void {
  fileList.forEach((file, index) => loadPreviewUrl(file, index))
}

/** 获取图片实际展示地址。 */
function getImageUrl(file: IImageFile): string {
  return previewUrlMap.value[getFileKey(file)] || file.url || (!file.fileName ? file.fileUrl || '' : '')
}

/** 执行图片上传，并保存可取消请求。 */
async function customHttpRequest(options: UploadRequestOptions): Promise<void> {
  const uid = options.file.uid
  const formData = new FormData()
  formData.append('file', options.file)
  try {
    const response = await uploadFile(formData, {
      url: props.action,
      headers: { Client: 'tender' },
      onUploadProgress(event) {
        if (!event.total) return
        const percent = Math.round((event.loaded / event.total) * 100)
        updateProgress(options.file, percent)
        const progressEvent = { ...event, percent } as unknown as UploadProgressEvent
        options.onProgress(progressEvent)
      },
      cancelToken: new axios.CancelToken((cancel) => cancelRequests.value.set(uid, cancel)),
    })
    cancelRequests.value.delete(uid)
    options.onSuccess(response)
    handleUploadSuccess(response, options.file)
  } catch (error) {
    if (axios.isCancel(error)) return
    const uploadError = (error instanceof Error ? error : new Error('图片上传失败')) as unknown as Parameters<UploadRequestOptions['onError']>[0]
    options.onError(uploadError)
    clearUploadingFile(uid)
    ElMessage.error('图片上传失败，请重试')
  }
}

/** 校验图片大小和扩展名，并加入上传进度列表。 */
function beforeUpload(file: UploadRawFile): boolean {
  const fileSize = file.size / 1024 / 1024
  if (props.uploadMax !== false && fileSize > props.uploadMax) {
    ElMessage.warning(`文件大小不能超过${props.uploadMax}M`)
    return false
  }
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
  if (props.acceptList !== false && !props.acceptList.includes(extension)) {
    ElMessage.warning('不支持的文件格式')
    return false
  }
  uploadingFiles.value.push({ uid: file.uid, name: file.name, percentage: 0 })
  return true
}

/** 同步指定图片的上传进度。 */
function updateProgress(file: UploadRawFile, percentage: number): void {
  const target = uploadingFiles.value.find((item) => item.uid === file.uid)
  if (target) target.percentage = Math.min(90, Math.floor(percentage))
}

/** 从上传临时状态中移除指定图片。 */
function clearUploadingFile(uid: number): void {
  uploadingFiles.value = uploadingFiles.value.filter((item) => item.uid !== uid)
  tempFileList.value = tempFileList.value.filter((item) => item.uid !== uid)
  cancelRequests.value.delete(uid)
}

/** 将接口返回内容转换为组件统一图片结构。 */
function createImageFile(file: UploadRawFile, data: string | Record<string, unknown>): IImageFile {
  if (typeof data === 'string') {
    return { fileName: data, fileOriginName: file.name, raw: file, url: createLocalPreview(file), uploadUser: getUploadUser(), uploadTime: formatUploadTime() }
  }
  return {
    fileId: data.id as string | number | undefined,
    fileName: String(data.fileName || file.name),
    fileOriginName: String(data.fileOriginName || file.name),
    fileUrl: data.minIoUrl as string | undefined,
    url: createLocalPreview(file),
    raw: file,
    uploadUser: getUploadUser(),
    uploadTime: formatUploadTime(),
  }
}

/** 创建并记录本地图片预览地址。 */
function createLocalPreview(file: File): string {
  const url = URL.createObjectURL(file)
  localPreviewUrls.value.push(url)
  return url
}

/** 写入上传成功图片并通知父组件。 */
function handleUploadSuccess(response: { code: number; data: string | Record<string, unknown>; message?: string }, file: UploadRawFile): void {
  clearUploadingFile(file.uid)
  if (response.code !== 200) {
    ElMessage.warning(response.message || '上传失败')
    return
  }
  const newFile = createImageFile(file, response.data)
  const fileList = [...uploadedFileList.value, newFile]
  emit('update:modelValue', fileList)
  emit('updatePage', fileList)
  clearFormValidate()
  loadPreviewUrl(newFile, fileList.length - 1)
  ElMessage.success('上传成功')
}

/** 清除图片字段对应的表单校验。 */
function clearFormValidate(): void {
  const config = props.formRuleValid
  if (config.ref && config.key) {
    const key = config.path ? `${config.path}.${config.index}.${config.key}` : config.key
    config.ref.clearValidate([key])
  }
  emit('clearValid')
}

/** 取消指定图片上传请求并清理临时状态。 */
function handleCancelUpload(file: IUploadingFile): void {
  cancelRequests.value.get(file.uid)?.('用户取消上传')
  clearUploadingFile(file.uid)
  const uploadFileItem = uploadRef.value?.uploadFiles?.find((item: UploadUserFile) => item.uid === file.uid)
  uploadRef.value?.abort(uploadFileItem)
  ElMessage.success('已取消上传')
}

/** 删除已经上传完成的图片。 */
function handleRemove(index: number): void {
  const fileList = [...uploadedFileList.value]
  const removedFile = fileList.splice(index, 1)[0]
  if (removedFile?.url && localPreviewUrls.value.includes(removedFile.url)) {
    URL.revokeObjectURL(removedFile.url)
    localPreviewUrls.value = localPreviewUrls.value.filter((url) => url !== removedFile.url)
  }
  emit('update:modelValue', fileList)
  emit('updatePage', fileList)
  ElMessage.success('删除成功')
}

/** 打开图片大图预览。 */
async function handlePictureCardPreview(file: IImageFile): Promise<void> {
  if (!getImageUrl(file)) await loadPreviewUrl(file)
  const url = getImageUrl(file)
  if (!url) {
    ElMessage.warning('暂无可预览的图片地址')
    return
  }
  dialogImageUrl.value = url
  dialogVisible.value = true
}

/** 下载指定图片。 */
async function handleDownload(file: IImageFile): Promise<void> {
  try {
    if (file.fileName) {
      const blob = await downloadFile({ fileName: file.fileName, downloadName: file.fileOriginName, url: '/api/tender/downloadFile' })
      download(blob, file.fileOriginName)
      return
    }
    const url = getImageUrl(file)
    if (!url) {
      ElMessage.warning('暂无可下载的图片地址')
      return
    }
    download(url, file.fileOriginName || file.name)
  } catch {
    ElMessage.error('图片下载失败')
  }
}

/** 提示图片上传数量达到上限。 */
function handleExceed(): void {
  if (props.limit === false || props.limit === 1) return
  ElMessage.warning(`最多支持上传${props.limit}张图片！`)
}

/** 取消全部上传请求并释放本地预览地址。 */
function clearResources(): void {
  cancelRequests.value.forEach((cancel) => cancel('组件销毁，取消上传'))
  cancelRequests.value.clear()
  localPreviewUrls.value.forEach((url) => URL.revokeObjectURL(url))
  localPreviewUrls.value = []
  uploadingFiles.value = []
  tempFileList.value = []
}

onBeforeUnmount(clearResources)

defineExpose({ uploadRef, cancelAllUploads: clearResources })
</script>

<style lang="scss" scoped>
.image-upload-wrapper {
  width: 100%;
}

.upload-none :deep(.el-upload) {
  display: none;
}

:deep(.el-upload-list--picture-card .el-upload-list__item),
:deep(.el-upload--picture-card) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 100px;
}

.image-file-list,
.image-upload-wrap {
  display: flex;
  flex-wrap: wrap;
}

.image-upload-wrap {
  align-items: flex-start;
}

.image-upload-wrap :deep(.el-upload) {
  margin: 0 8px 8px 0;
}

.image-file-card {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 8px 8px 0;
  overflow: hidden;
  border: 1px solid #cdd0d6;
  border-radius: 6px;
}

.image-file-thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-file-placeholder {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 28px;
  background: #f5f7fa;
}

.image-file-actions {
  position: absolute;
  top: 0;
  left: 0;
  display: none;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: #fff;
  background-color: rgba(0, 0, 0, 0.5);
}

.image-file-card:hover .image-file-actions {
  display: flex;
}

.image-file-actions-inner {
  display: flex;
  align-items: center;
}

.image-file-actions-inner .el-icon {
  cursor: pointer;
}

.image-file-actions-inner .el-icon + .el-icon {
  margin-left: 12px;
}

.preview-image {
  display: block;
  width: 100%;
  max-height: 70vh;
  object-fit: contain;
}

.uploading-list {
  padding: 10px;
  margin: 10px 0;
  border-radius: 8px;
  background: #f5f7fa;
}

.uploading-item {
  position: relative;
  display: flex;
  align-items: center;
  padding: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.uploading-item:last-child {
  border-bottom: none;
}

.uploading-name {
  flex: 1;
  max-width: 300px;
  margin: 0 12px;
  overflow: hidden;
  color: #606266;
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.uploading-actions {
  display: flex;
  align-items: center;
}

.cancel-upload-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  margin-left: 8px;
}

:deep(.el-progress__text) {
  min-width: 40px;
}
</style>
