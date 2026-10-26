<template>
  <div :class="['editor-box', selfDisabled ? 'editor-disabled' : '']">
    <Toolbar
      v-if="!props.hideToolBar"
      class="editor-toolbar"
      :editor="editorRef"
      :default-config="toolbarConfig"
      :mode="props.mode"
    />
    <Editor
      v-model="valueHtml"
      class="editor-content"
      :style="{ height: props.height }"
      :mode="props.mode"
      :default-config="editorConfig"
      @on-created="handleCreated"
      @on-blur="handleBlur"
      @on-change="handleChange"
    />
  </div>
</template>

<script setup lang="ts" name="BaseWangEditor">
import { computed, inject, nextTick, onBeforeUnmount, shallowRef, watch } from 'vue'
import type { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'
import { formContextKey, formItemContextKey } from 'element-plus'
import { ElMessage } from 'element-plus'
import { getFilePreviewUrl, uploadFile } from '@/api/common'

type editorMode = 'default' | 'simple'

interface IProps {
  modelValue: string
  toolbarConfig?: Partial<IToolbarConfig>
  editorConfig?: Partial<IEditorConfig>
  height?: string
  mode?: editorMode
  hideToolBar?: boolean
  disabled?: boolean
  httpRequest?: (formData: FormData) => Promise<unknown>
  maxlength?: number | string
  maxstrLength?: number | string
}

const props = withDefaults(defineProps<IProps>(), {
  toolbarConfig: () => ({ excludeKeys: [] }),
  editorConfig: () => ({ placeholder: '请输入内容...', MENU_CONF: {} }),
  height: '500px',
  mode: 'default',
  hideToolBar: false,
  disabled: false,
  maxlength: 1000,
  maxstrLength: 200000,
})

const emit = defineEmits<{
  (event: 'update:modelValue', value: string): void
  (event: 'check-validate'): void
  (event: 'isOver', value: { limit: number | string; isOver: boolean }): void
}>()

const editorRef = shallowRef<IDomEditor>()
const formContext = inject(formContextKey, undefined)
const formItemContext = inject(formItemContextKey, undefined)

/** 合并富文本工具栏配置，避免直接修改父组件传入对象。 */
const toolbarConfig = computed<Partial<IToolbarConfig>>(() => ({
  excludeKeys: [],
  ...props.toolbarConfig,
}))

/** 合并富文本编辑器配置并接入当前项目上传接口。 */
const editorConfig = computed<Partial<IEditorConfig>>(() => {
  const menuConfig = {
    ...(props.editorConfig.MENU_CONF || {}),
    uploadImage: {
      ...props.editorConfig.MENU_CONF?.uploadImage,
      customUpload: uploadImage,
    },
  }
  return {
    placeholder: '请输入内容...',
    ...props.editorConfig,
    MENU_CONF: menuConfig,
  }
})

/** 判断富文本编辑器是否处于禁用状态。 */
const selfDisabled = computed(() => Boolean(props.disabled || formContext?.disabled))

/** 建立富文本内容双向绑定，并将空编辑器统一为普通空字符串。 */
const valueHtml = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', editorRef.value?.isEmpty() ? '' : value),
})

watch(selfDisabled, (disabled) => {
  nextTick(() => setEditorDisabled(disabled))
}, { immediate: true })

/** 保存编辑器实例并同步初始禁用状态。 */
function handleCreated(editor: IDomEditor): void {
  editorRef.value = editor
  setEditorDisabled(selfDisabled.value)
}

/** 根据组件状态启用或禁用富文本编辑器。 */
function setEditorDisabled(disabled: boolean): void {
  if (!editorRef.value) return
  if (disabled) editorRef.value.disable()
  else editorRef.value.enable()
}

/** 上传富文本图片并插入后台返回的在线预览地址。 */
async function uploadImage(file: File, insertFn: (url: string, alt?: string, href?: string) => void): Promise<void> {
  const formData = new FormData()
  formData.append('file', file)
  try {
    const response = props.httpRequest ? await props.httpRequest(formData) : await uploadFile(formData, {
      url: '/api/tender/upload',
      headers: { Client: 'tender' },
    })
    const fileName = getUploadedFileName(response)
    if (!fileName) throw new Error('上传接口未返回文件名')
    const previewResponse = await getFilePreviewUrl(fileName)
    insertFn(previewResponse.data, file.name)
  } catch {
    ElMessage.error('富文本图片上传失败')
  }
}

/** 从上传接口响应中读取后台文件名。 */
function getUploadedFileName(response: unknown): string {
  if (!response || typeof response !== 'object') return ''
  const result = response as { data?: string | Record<string, unknown> }
  if (typeof result.data === 'string') return result.data
  return String(result.data?.fileName || '')
}

/** 富文本失焦时触发表单字段校验。 */
function handleBlur(): void {
  if (formItemContext?.prop) formContext?.validateField([formItemContext.prop])
  emit('check-validate')
}

/** 提取富文本中的纯文本内容。 */
function getText(html: string): string {
  return html.replace(/<[^>]+>/g, '')
}

/** 富文本内容改变时判断纯文本和 HTML 长度是否超限。 */
function handleChange(editor: IDomEditor): void {
  const html = editor.getHtml()
  const text = getText(html)
  emit('isOver', {
    limit: props.maxlength,
    isOver: text.length > Number(props.maxlength) || html.length > Number(props.maxstrLength),
  })
}

/** 组件销毁前释放富文本编辑器实例。 */
function destroyEditor(): void {
  editorRef.value?.destroy()
}

onBeforeUnmount(destroyEditor)

defineExpose({ editor: editorRef })
</script>

<style scoped lang="scss">
@import "./index.scss";
</style>
