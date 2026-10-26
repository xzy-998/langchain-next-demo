<template>
  <div class="file-list">
    <!-- 只展示已经上传完成的文件。 -->
    <div v-for="(item, index) in uploadedFileList" :key="getFileKey(item, index)" class="file-item" @click="handlePreview(item)">
      <el-icon color="cornflowerblue">
        <Paperclip />
      </el-icon>
      <span class="file-name" :class="{ 'file-change-highlight': item.change_ }">{{ item.fileOriginName || item.name }}</span>
      <span v-if="props.downloadShow || mobileType" class="file-action download-action" @click.stop="handleDownload(item)">下载</span>
      <span v-if="!props.disabled" class="file-action remove-action" @click.stop="handleRemove(index)">删除</span>
    </div>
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

  <div class="upload-demo" :class="{ 'upload-demo--drag': props.drag }">
    <el-upload
      ref="uploadRef"
      v-model:file-list="tempFileList"
      :accept="acceptValue"
      :auto-upload="props.autoUpload"
      :before-upload="beforeUpload"
      :drag="props.drag"
      :disabled="props.disabledBtn || props.disabled"
      :http-request="customHttpRequest"
      :limit="uploadLimit"
      :on-change="handleManualChange"
      :on-exceed="handleExceed"
      :show-file-list="false"
    >
      <div v-if="props.drag" class="base-upload-drag-text">{{ props.buttonText }}</div>
      <BaseButton v-else type="primary" :icon="UploadFilled" :disabled="props.disabledBtn || props.disabled"
        :stop-propagation="false">
        {{ props.buttonText }}
      </BaseButton>
      <template #tip>
        <div class="el-upload__tip">{{ props.uploadTip }}</div>
      </template>
    </el-upload>
  </div>

  <BaseDialog v-model="imageDialogVisible" title="查看图片" width="500px" :close-on-click-modal="false">
    <img class="preview-image" :src="previewImageUrl" alt="预览图片" />
    <template #footer></template>
  </BaseDialog>

  <BaseDialog v-model="videoDialogVisible" class="upload-video-preview-dialog" title="在线播放" width="90%" top="4vh"
    :close-on-click-modal="false" @close="closeVideoPreview">
    <div class="upload-video-preview-box">
      <video v-if="previewVideoUrl" class="upload-video-preview" :src="previewVideoUrl" controls autoplay></video>
    </div>
    <template #footer></template>
  </BaseDialog>
</template>

<script setup lang="ts" name="demoUploadFile">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Close, Paperclip, UploadFilled } from '@element-plus/icons-vue'
import { ElMessage, type UploadProgressEvent, type UploadRawFile, type UploadRequestOptions, type UploadUserFile } from 'element-plus'
import axios, { type Canceler } from 'axios'
import download from 'downloadjs'
import { downloadFile, getFilePreviewUrl, uploadFile } from '@/api/common'
import { useAppStore } from '@/stores/app'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseDialog from '@/components/BaseDialog/index.vue'

interface IFileItem {
  fileId?: string | number
  fileName: string
  fileOriginName: string
  fileUrl?: string
  name?: string
  change_?: boolean
  raw?: UploadRawFile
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
  modelValue?: IFileItem[] | IFileItem | null
  autoUpload?: boolean
  disabled?: boolean
  disabledBtn?: boolean
  limit?: number | false
  downloadShow?: boolean
  acceptList?: string[] | false
  uploadTip?: string
  uploadMax?: number | false
  formRuleValid?: IFormRuleValid
  action?: string
  drag?: boolean
  buttonText?: string
}

const props = withDefaults(defineProps<IProps>(), {
  modelValue: () => [],
  autoUpload: true,
  disabled: false,
  disabledBtn: false,
  limit: false,
  downloadShow: true,
  acceptList: () => ['.pdf', '.docx', '.xlsx', '.doc', '.xls', '.zip', '.rar', '.7z'],
  uploadTip: '请上传 PDF、DOCX、XLSX、DOC、XLS、ZIP、RAR、7z 文件，大小不超过100M',
  uploadMax: 100,
  formRuleValid: () => ({}),
  action: '/api/tender/upload',
  drag: false,
  buttonText: '点击上传报告',
})

const emit = defineEmits<{
  (event: 'update:modelValue', value: IFileItem[]): void
  (event: 'updatePage', value: IFileItem[]): void
}>()

const appStore = useAppStore()
const router = useRouter()
const uploadRef = ref()
const tempFileList = ref<UploadUserFile[]>([])
const uploadedFileList = ref<IFileItem[]>([])
const uploadingFiles = ref<IUploadingFile[]>([])
const cancelRequests = ref(new Map<number, Canceler>())
const imageDialogVisible = ref(false)
const previewImageUrl = ref('')
const videoDialogVisible = ref(false)
const previewVideoUrl = ref('')

/** 生成上传组件接受的文件后缀字符串。 */
const acceptValue = computed(() => props.acceptList === false ? undefined : props.acceptList.join(','))

/** 判断当前浏览器是否为移动端。 */
const mobileType = computed(() => /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent))

/** 将业务数量限制转换为上传组件支持的数量。 */
const uploadLimit = computed(() => props.limit === false ? undefined : props.limit)

/** 把外部单个文件或文件数组统一转换为文件列表。 */
function normalizeFiles(value: IFileItem[] | IFileItem | null | undefined): IFileItem[] {
  if (!value) return []
  return (Array.isArray(value) ? value : [value]).map((item) => ({ ...item, name: item.fileOriginName || item.name }))
}

watch(() => props.modelValue, (value) => {
  uploadedFileList.value = normalizeFiles(value)
}, { immediate: true, deep: true })

/** 格式化文件上传时间。 */
function formatUploadTime(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** 获取当前上传用户名称。 */
function getUploadUser(): string {
  return appStore.userInfo.name || appStore.userInfo.username || ''
}

/** 执行文件上传，并保存可取消请求。 */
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
    appendFile(options.file, response)
  } catch (error) {
    cancelRequests.value.delete(uid)
    if (axios.isCancel(error)) return
    const uploadError = (error instanceof Error ? error : new Error('上传失败')) as unknown as Parameters<UploadRequestOptions['onError']>[0]
    options.onError(uploadError)
    clearUploadingFile(uid)
    ElMessage.error('文件上传失败，请重试')
  }
}

/** 校验文件大小和扩展名。 */
function validateFile(file: UploadRawFile): boolean {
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
  return true
}

/** 自动上传前校验文件，并加入上传进度列表。 */
function beforeUpload(file: UploadRawFile): boolean {
  if (!validateFile(file)) return false
  uploadingFiles.value.push({ uid: file.uid, name: file.name, percentage: 0 })
  return true
}

/** 把手动上传模式选择的文件同步给父级表单。 */
function handleManualChange(file: UploadUserFile, fileList: UploadUserFile[]): void {
  if (props.autoUpload || !file.raw) return
  if (!validateFile(file.raw)) {
    tempFileList.value = fileList.filter((item) => item.uid !== file.uid)
    return
  }

  const existingFiles = uploadedFileList.value.filter((item) => !item.raw)
  const selectedFiles = fileList
    .filter((item): item is UploadUserFile & { raw: UploadRawFile } => Boolean(item.raw))
    .map((item) => ({
      fileName: item.name,
      fileOriginName: item.name,
      name: item.name,
      raw: item.raw,
      uploadUser: getUploadUser(),
      uploadTime: formatUploadTime(),
    }))
  const nextFiles = props.limit === 1
    ? selectedFiles.slice(-1)
    : [...existingFiles, ...selectedFiles]
  emit('update:modelValue', nextFiles)
  emit('updatePage', nextFiles)
  clearFormValidate()
}

/** 同步指定文件的上传进度。 */
function updateProgress(file: UploadRawFile, percentage: number): void {
  const target = uploadingFiles.value.find((item) => item.uid === file.uid)
  if (target) target.percentage = Math.min(90, Math.floor(percentage))
}

/** 从上传临时状态中移除指定文件。 */
function clearUploadingFile(uid: number): void {
  uploadingFiles.value = uploadingFiles.value.filter((item) => item.uid !== uid)
  tempFileList.value = tempFileList.value.filter((item) => item.uid !== uid)
  cancelRequests.value.delete(uid)
}

/** 将接口返回内容转换为组件统一文件结构。 */
function createFileItem(file: UploadRawFile, data: string | Record<string, unknown>): IFileItem {
  if (typeof data === 'string') {
    return { fileName: data, fileOriginName: file.name, raw: file, uploadUser: getUploadUser(), uploadTime: formatUploadTime() }
  }
  return {
    fileId: data.id as string | number | undefined,
    fileName: String(data.fileName || file.name),
    fileOriginName: String(data.fileOriginName || file.name),
    fileUrl: data.minIoUrl as string | undefined,
    raw: file,
    uploadUser: getUploadUser(),
    uploadTime: formatUploadTime(),
  }
}

/** 写入上传成功文件并通知父组件。 */
function appendFile(file: UploadRawFile, response: { code: number; data: string | Record<string, unknown>; message?: string }): void {
  clearUploadingFile(file.uid)
  if (response.code !== 200) {
    ElMessage.warning(response.message || '上传失败')
    return
  }
  const newFile = createFileItem(file, response.data)
  const fileList = props.limit === 1 ? [newFile] : [...uploadedFileList.value, newFile]
  emit('update:modelValue', fileList)
  emit('updatePage', fileList)
  clearFormValidate()
  ElMessage.success('上传成功')
}

/** 清除附件字段对应的表单校验。 */
function clearFormValidate(): void {
  const config = props.formRuleValid
  if (!config.ref || !config.key) return
  const key = config.path ? `${config.path}.${config.index}.${config.key}` : config.key
  config.ref.clearValidate([key])
}

/** 取消指定上传请求并清理临时状态。 */
function handleCancelUpload(file: IUploadingFile): void {
  cancelRequests.value.get(file.uid)?.('用户取消上传')
  clearUploadingFile(file.uid)
  const uploadFileItem = uploadRef.value?.uploadFiles?.find((item: UploadUserFile) => item.uid === file.uid)
  uploadRef.value?.abort(uploadFileItem)
  ElMessage.success('已取消上传')
}

/** 删除已经上传完成的文件。 */
function handleRemove(index: number): void {
  const fileList = [...uploadedFileList.value]
  const [removedFile] = fileList.splice(index, 1)
  if (removedFile?.raw) {
    tempFileList.value = tempFileList.value.filter((item) => item.uid !== removedFile.raw?.uid)
  }
  emit('update:modelValue', fileList)
  emit('updatePage', fileList)
  ElMessage.success('删除成功')
}

/** 提示文件上传数量达到上限。 */
function handleExceed(): void {
  if (props.limit === false || props.limit === 1) return
  ElMessage.warning(`最多支持上传${props.limit}个文件！`)
}

/** 下载指定文件。 */
async function handleDownload(item: IFileItem): Promise<void> {
  try {
    const blob = await downloadFile({ fileName: item.fileName, downloadName: item.fileOriginName, url: '/api/tender/downloadFile' })
    download(blob, item.fileOriginName)
  } catch {
    ElMessage.error('文件下载失败')
  }
}

/** 根据文件类型打开图片、视频或文档预览。 */
async function handlePreview(file: IFileItem): Promise<void> {
  const name = file.fileOriginName || file.name || ''
  if (/\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(name)) return openImagePreview(file)
  if (/\.(mp4|mov|avi|wmv|flv|mkv|webm|m4v)$/i.test(name)) return openVideoPreview(file)
  if (/\.pdf$/i.test(name)) return openDocumentPreview(file, 'pdf')
  if (/\.docx$/i.test(name)) return openDocumentPreview(file, 'docx')
  if (/\.xlsx$/i.test(name)) return openDocumentPreview(file, 'xlsx')
  ElMessage.warning('暂不支持该文件格式的在线预览，请下载文件后查看')
}

/** 根据设备类型打开独立文档预览页面。 */
function openDocumentPreview(file: IFileItem, fileType: string): void {
  const routeLocation = {
    path: '/previewFilePage',
    query: {
      fileName: file.fileName,
      fileType,
      fileOriginName: file.fileOriginName || file.name || '',
    },
  }
  if (mobileType.value) {
    router.push(routeLocation)
    return
  }
  window.open(router.resolve(routeLocation).href, '_blank')
}

/** 打开图片预览弹窗。 */
async function openImagePreview(file: IFileItem): Promise<void> {
  try {
    const response = await getFilePreviewUrl(file.fileName)
    previewImageUrl.value = response.data
    imageDialogVisible.value = true
  } catch {
    ElMessage.error('图片预览地址获取失败')
  }
}

/** 打开视频在线播放弹窗。 */
async function openVideoPreview(file: IFileItem): Promise<void> {
  try {
    const response = await getFilePreviewUrl(file.fileName)
    previewVideoUrl.value = response.data
    videoDialogVisible.value = true
  } catch {
    ElMessage.error('视频预览地址获取失败')
  }
}

/** 关闭视频弹窗后清空播放地址。 */
function closeVideoPreview(): void {
  previewVideoUrl.value = ''
}

/** 生成文件列表稳定键值。 */
function getFileKey(item: IFileItem, index: number): string {
  return String(item.fileId || item.fileName || index)
}

/** 取消组件持有的全部上传请求。 */
function cancelAllUploads(): void {
  cancelRequests.value.forEach((cancel) => cancel('组件销毁，取消上传'))
  cancelRequests.value.clear()
  uploadingFiles.value = []
  tempFileList.value = []
}

onBeforeUnmount(cancelAllUploads)

defineExpose({ uploadRef, cancelAllUploads })
</script>

<style lang="scss" scoped>
.file-list {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.file-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin: 0 12px 12px 0;
  border: 1px solid #efefef;
  border-radius: 18px;
  cursor: pointer;
}

.file-name {
  max-width: 320px;
  margin: 0 12px 0 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-change-highlight {
  color: var(--el-color-warning);
}

.file-action {
  margin-left: 8px;
  font-size: 12px;
  cursor: pointer;
}

.download-action {
  color: var(--el-color-primary);
}

.remove-action {
  color: var(--el-color-danger);
}

.upload-demo {
  display: flex;
  width: 100%;
  padding: 20px 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 1px dashed #ccc;
  border-radius: 8px;
  background: #f9fafb;
  text-align: center;
}

.base-upload-drag-text {
  color: #4b5563;
  font-size: 13px;
}

.upload-demo--drag {
  padding: 0;
  align-items: stretch;
  background: transparent;
  border: 0;
}

.upload-demo--drag :deep(.el-upload) {
  width: 100%;
}

.upload-demo--drag :deep(.el-upload__tip) {
  margin-left: 0;
}

:deep(.el-upload__tip) {
  margin-left: 50px;
  text-align: left;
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

.preview-image {
  display: block;
  width: 100%;
  max-height: 70vh;
  object-fit: contain;
}
</style>

<style lang="scss">
.upload-video-preview-dialog {
  height: 92vh;
  display: flex;
  flex-direction: column;
}

.upload-video-preview-dialog .el-dialog__body {
  display: flex;
  flex: 1;
  min-height: 0;
  max-height: none !important;
  box-sizing: border-box;
  flex-direction: column;
  overflow: hidden;
}

.upload-video-preview-box {
  display: flex;
  flex: 1;
  width: 100%;
  min-height: 0;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #000;
}

.upload-video-preview {
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  background: #000;
}
</style>
