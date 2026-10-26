<template>
  <div class="map-playground">
    <div class="map-playground__mobile-selects">
      <el-select v-model="activeCategory" aria-label="选择方法分类">
        <el-option v-for="category in categories" :key="category.value" :label="category.label" :value="category.value" />
      </el-select>
      <el-select v-model="activeMethodKey" aria-label="选择演示方法">
        <el-option v-for="method in categoryMethods" :key="method.key" :label="method.label" :value="method.key" />
      </el-select>
    </div>

    <div class="map-playground__workspace">
      <aside class="map-playground__navigation" aria-label="方法导航">
        <button
          v-for="category in categories"
          :key="category.value"
          type="button"
          class="map-playground__category"
          :class="{ 'is-active': category.value === activeCategory }"
          @click="selectCategory(category.value)"
        >
          {{ category.label }}
        </button>
        <div class="map-playground__methods">
          <button
            v-for="method in categoryMethods"
            :key="method.key"
            type="button"
            class="map-playground__method"
            :class="{ 'is-active': method.key === activeMethodKey }"
            @click="selectMethod(method.key)"
          >
            {{ method.label }}
          </button>
        </div>
      </aside>

      <main class="map-playground__preview">
        <div class="map-playground__map">
          <slot name="map" />
        </div>
        <div class="map-playground__status" aria-live="polite">
          <span :class="{ 'is-ready': ready, 'is-error': Boolean(errorText) }">{{ statusText }}</span>
          <span>{{ currentMethod?.label || '请选择方法' }}</span>
        </div>
      </main>

      <aside class="map-playground__panel">
        <el-radio-group v-model="mobilePanel" class="map-playground__mobile-panels" aria-label="选择配置内容">
          <el-radio-button label="params">参数</el-radio-button>
          <el-radio-button label="code">代码</el-radio-button>
          <el-radio-button label="result">结果</el-radio-button>
        </el-radio-group>

        <section class="map-playground__section map-playground__section--params" :class="{ 'is-mobile-active': mobilePanel === 'params' }">
          <div class="map-playground__section-header">
            <strong>方法参数</strong>
            <el-radio-group v-model="activeMode" size="small" aria-label="选择参数编辑模式">
              <el-radio-button label="form">基础表单</el-radio-button>
              <el-radio-button label="json">高级 JSON</el-radio-button>
            </el-radio-group>
          </div>

          <div v-if="activeMode === 'form'" class="map-playground__form">
            <label v-for="field in currentMethod?.fields || []" :key="field.key" class="map-playground__field">
              <span class="map-playground__label">{{ field.label }}</span>
              <el-input
                v-if="field.type === 'text'"
                v-model="values[field.key]"
                :aria-label="field.label"
              />
              <el-input-number
                v-else-if="field.type === 'number'"
                v-model="values[field.key]"
                :min="field.min"
                :max="field.max"
                :step="field.step || 1"
                :aria-label="field.label"
              />
              <div v-else-if="field.type === 'coordinate'" class="map-playground__coordinate">
                <el-input-number
                  v-model="values[field.key][0]"
                  :step="field.step || 0.000001"
                  :aria-label="`${field.label}经度`"
                  @change="handleCoordinateChange(field.key)"
                />
                <el-input-number
                  v-model="values[field.key][1]"
                  :step="field.step || 0.000001"
                  :aria-label="`${field.label}纬度`"
                  @change="handleCoordinateChange(field.key)"
                />
              </div>
              <el-input
                v-else-if="field.type === 'coordinates' || field.type === 'json'"
                :model-value="formatFieldJson(values[field.key])"
                type="textarea"
                :rows="4"
                :aria-label="field.label"
                @change="updateFieldJson(field.key, $event)"
              />
              <el-color-picker
                v-else-if="field.type === 'color'"
                v-model="values[field.key]"
                show-alpha
                :aria-label="field.label"
              />
              <el-slider
                v-else-if="field.type === 'slider'"
                v-model="values[field.key]"
                :min="field.min || 0"
                :max="field.max || 100"
                :step="field.step || 1"
                show-input
                :aria-label="field.label"
              />
              <el-switch
                v-else-if="field.type === 'boolean'"
                v-model="values[field.key]"
                :aria-label="field.label"
              />
              <el-select
                v-else-if="field.type === 'select'"
                v-model="values[field.key]"
                :aria-label="field.label"
              >
                <el-option v-for="option in field.options || []" :key="String(option.value)" :label="option.label" :value="option.value" />
              </el-select>
              <span v-if="field.hint" class="map-playground__hint">{{ field.hint }}</span>
            </label>
          </div>

          <label v-else class="map-playground__field">
            <span class="map-playground__label">完整参数 JSON</span>
            <el-input v-model="jsonText" type="textarea" :rows="14" aria-label="完整参数 JSON" />
          </label>

          <p v-if="errorText" class="map-playground__error" role="alert">{{ errorText }}</p>
          <div class="map-playground__actions">
            <el-button type="primary" :loading="running" :disabled="!ready || !currentMethod" @click="runMethod">运行</el-button>
            <el-button :disabled="running || !currentMethod" @click="resetMethod">重置</el-button>
            <el-button :disabled="running || !currentMethod" @click="clearMethod">清除</el-button>
          </div>
        </section>

        <section class="map-playground__section map-playground__section--code" :class="{ 'is-mobile-active': mobilePanel === 'code' }">
          <div class="map-playground__code-header">
            <div class="map-playground__section-title">Vue 调用代码</div>
            <el-radio-group v-model="methodCodeLanguage" size="small" aria-label="选择地图示例代码语言">
              <el-radio-button label="javascript">JavaScript</el-radio-button>
              <el-radio-button label="typescript">TypeScript</el-radio-button>
            </el-radio-group>
          </div>
          <BaseCodeViewer :code="methodCode" language="vue" />
        </section>

        <section class="map-playground__section map-playground__section--result" :class="{ 'is-mobile-active': mobilePanel === 'result' }">
          <div class="map-playground__section-title">返回结果</div>
          <BaseCodeViewer :code="resultText" language="json" />
        </section>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import BaseCodeViewer from '@/components/BaseCodeViewer/index.vue'
import type { mapMethodContext, mapMethodDefinition } from '../amap/types'
import { cloneMethodValues, getDefaultCategoryMethod, moveMapToCoordinate, parseMethodValues, stringifyMethodResult, validateMethodValues } from '../amap/playground.js'
import { getCodeExample } from '../codeExamples.js'

const props = withDefaults(defineProps<{
  /** 配置化方法目录。 */
  methods: mapMethodDefinition[]
  /** 方法分类名称。 */
  categoryLabels?: Record<string, string>
  /** BaseAmap 组件实例。 */
  amap?: any
  /** BaseLoca 组件实例。 */
  loca?: any
  /** BaseAmapUi 组件实例。 */
  amapUi?: any
  /** 当前 SDK 是否就绪。 */
  ready?: boolean
}>(), {
  methods: () => [],
  categoryLabels: () => ({}),
  amap: null,
  loca: null,
  amapUi: null,
  ready: false,
})

const emit = defineEmits<{
  /** 方法运行完成事件。 */
  (event: 'executed', value: { key: string; result: any }): void
}>()

const activeCategory = ref(props.methods[0]?.category || '')
const activeMethodKey = ref(props.methods[0]?.key || '')
const activeMode = ref<'form' | 'json'>('form')
const mobilePanel = ref<'params' | 'code' | 'result'>('params')
const methodCodeLanguage = ref<'javascript' | 'typescript'>('javascript')
const values = ref<Record<string, any>>(cloneMethodValues(props.methods[0]?.defaults || {}))
const jsonText = ref(JSON.stringify(values.value, null, 2))
const resultText = ref(JSON.stringify({ message: '运行方法后显示结果' }, null, 2))
const errorText = ref('')
const running = ref(false)
const cleanupRefs = ref<Array<() => void | Promise<void>>>([])
let runId = 0

/** 从方法目录生成不重复的分类导航。 */
const categories = computed(() => {
  const values = new Set(props.methods.map((method) => method.category))
  return Array.from(values).map((value) => ({ value, label: props.categoryLabels[value] || value }))
})

/** 获取当前分类下的方法列表。 */
const categoryMethods = computed(() => props.methods.filter((method) => method.category === activeCategory.value))

/** 获取当前选中的方法定义。 */
const currentMethod = computed(() => props.methods.find((method) => method.key === activeMethodKey.value))

/** 按当前参数生成完整 Vue 调用代码。 */
const methodCode = computed(() => {
  try {
    const methodValues = activeMode.value === 'json' ? parseMethodValues('json', values.value, jsonText.value) : values.value
    const code = currentMethod.value?.createCode(methodValues) || '// 请选择方法'
    return getCodeExample(code, methodCodeLanguage.value)
  } catch {
    const code = currentMethod.value?.createCode(values.value) || '// JSON 参数格式错误'
    return getCodeExample(code, methodCodeLanguage.value)
  }
})

/** 生成地图和方法的当前状态文本。 */
const statusText = computed(() => errorText.value ? '执行失败' : props.ready ? 'SDK 已就绪' : '等待 SDK 加载')

/** 生成方法执行上下文并提供清理函数登记入口。 */
function createContext(): mapMethodContext {
  return {
    amap: props.amap,
    loca: props.loca,
    amapUi: props.amapUi,
    registerCleanup: (cleanup) => cleanupRefs.value.push(cleanup),
    reportResult: (result) => {
      resultText.value = stringifyMethodResult({ method: currentMethod.value?.key, result })
    },
  }
}

/** 选择方法分类并定位到该分类的第一个方法。 */
function selectCategory(category: string): void {
  activeCategory.value = category
  const method = getDefaultCategoryMethod(props.methods, category)
  if (method) selectMethod(method.key)
}

/** 切换方法并恢复对应默认参数。 */
function selectMethod(key: string): void {
  const previousMethod = currentMethod.value
  if (activeMethodKey.value !== key) void clearResources(previousMethod)
  activeMethodKey.value = key
  resetMethod()
}

/** 将 JSON 字段格式化成可编辑文本。 */
function formatFieldJson(value: any): string {
  return typeof value === 'string' ? value : JSON.stringify(value, null, 2)
}

/** 解析并更新单个 JSON 类型字段。 */
function updateFieldJson(key: string, value: string): void {
  try {
    values.value[key] = JSON.parse(value)
    errorText.value = ''
  } catch {
    errorText.value = `${key} 的 JSON 格式错误`
  }
}

/** 坐标输入变化后将地图平移到当前目标坐标。 */
function handleCoordinateChange(key: string): void {
  moveMapToCoordinate(props.amap, values.value[key])
}

/** 执行当前方法，并忽略已被后续操作替代的异步结果。 */
async function runMethod(): Promise<void> {
  const method = currentMethod.value
  if (!method || running.value) return
  const taskId = ++runId
  running.value = true
  errorText.value = ''
  try {
    const methodValues = parseMethodValues(activeMode.value, values.value, jsonText.value)
    validateMethodValues(method, methodValues)
    await clearResources(method)
    const result = await method.execute(createContext(), methodValues)
    if (taskId !== runId) return
    const formatted = method.formatResult ? method.formatResult(result) : result
    resultText.value = stringifyMethodResult({ method: method.key, result: formatted })
    emit('executed', { key: method.key, result })
  } catch (error) {
    if (taskId !== runId) return
    errorText.value = error instanceof Error ? error.message : '方法执行失败'
    resultText.value = stringifyMethodResult({ method: method.key, error: errorText.value })
  } finally {
    if (taskId === runId) running.value = false
  }
}

/** 将当前方法参数恢复为定义中的默认值。 */
function resetMethod(): void {
  const defaults = currentMethod.value?.defaults || {}
  values.value = cloneMethodValues(defaults)
  jsonText.value = JSON.stringify(defaults, null, 2)
  errorText.value = ''
}

/** 清理当前方法创建的资源和自定义清理器。 */
async function clearResources(method = currentMethod.value): Promise<void> {
  const cleanups = cleanupRefs.value.slice().reverse()
  cleanupRefs.value = []
  for (const cleanup of cleanups) await cleanup()
  await method?.clear?.(createContext())
}

/** 取消当前任务并清空方法资源。 */
async function clearMethod(): Promise<void> {
  runId += 1
  running.value = false
  errorText.value = ''
  await clearResources()
  resultText.value = stringifyMethodResult({ method: currentMethod.value?.key, cleared: true })
}

watch(activeCategory, (category) => {
  if (!categoryMethods.value.some((method) => method.key === activeMethodKey.value)) selectCategory(category)
})
watch(activeMethodKey, (key) => {
  const method = props.methods.find((item) => item.key === key)
  if (method && activeCategory.value !== method.category) activeCategory.value = method.category
})
onBeforeUnmount(() => void clearResources())
</script>

<style lang="scss" scoped>
.map-playground {
  width: 100%;
  min-width: 0;
}

.map-playground__mobile-selects,
.map-playground__mobile-panels {
  display: none;
}

.map-playground__workspace {
  display: grid;
  grid-template-columns: minmax(184px, 0.72fr) minmax(420px, 1.8fr) minmax(320px, 1fr);
  min-width: 0;
  min-height: 620px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #dfe3e8;
  border-radius: 6px;
}

.map-playground__navigation {
  min-width: 0;
  padding: 10px 8px;
  overflow-y: auto;
  background: #f8fafc;
  border-right: 1px solid #e4e7ec;
  box-sizing: border-box;
}

.map-playground__category,
.map-playground__method {
  display: block;
  width: 100%;
  min-height: 42px;
  margin: 0 0 4px;
  padding: 8px 10px;
  color: #475467;
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: 4px;
  cursor: pointer;
  transition: color 180ms ease, background-color 180ms ease;
  box-sizing: border-box;
}

.map-playground__category:hover,
.map-playground__category:focus-visible,
.map-playground__method:hover,
.map-playground__method:focus-visible {
  color: #0958a8;
  background: #eaf4ff;
  outline: 2px solid #84caff;
  outline-offset: -2px;
}

.map-playground__category.is-active {
  color: #ffffff;
  font-weight: 600;
  background: #168bff;
}

.map-playground__methods {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #e4e7ec;
}

.map-playground__method {
  min-height: 38px;
  padding-left: 18px;
  font-size: 13px;
}

.map-playground__method.is-active {
  color: #0958a8;
  background: #eaf4ff;
}

.map-playground__preview {
  min-width: 0;
  padding: 12px;
  background: #f5f7fa;
  box-sizing: border-box;
}

.map-playground__map {
  position: relative;
  min-height: 520px;
}

.map-playground__status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  padding: 0 4px;
  color: #475467;
  font-size: 13px;
}

.map-playground__status span:first-child {
  color: #b54708;
}

.map-playground__status span.is-ready {
  color: #23764d;
}

.map-playground__status span.is-error {
  color: #b42318;
}

.map-playground__panel {
  min-width: 0;
  overflow-y: auto;
  border-left: 1px solid #e4e7ec;
  box-sizing: border-box;
}

.map-playground__section {
  padding: 16px;
  border-bottom: 1px solid #e4e7ec;
}

.map-playground__section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.map-playground__section-title {
  color: #344054;
  font-size: 14px;
  font-weight: 600;
}

.map-playground__code-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 32px;
  margin-bottom: 10px;
}

.map-playground__field {
  display: block;
  margin-bottom: 14px;
}

.map-playground__label {
  display: block;
  margin-bottom: 6px;
  color: #344054;
  font-size: 13px;
  line-height: 20px;
}

.map-playground__field :deep(.el-input-number),
.map-playground__field :deep(.el-select) {
  width: 100%;
}

.map-playground__coordinate {
  display: flex;
  align-items: center;
}

.map-playground__coordinate :deep(.el-input-number:first-child) {
  margin-right: 8px;
}

.map-playground__hint {
  display: block;
  margin-top: 5px;
  color: #667085;
  font-size: 12px;
  line-height: 18px;
}

.map-playground__error {
  margin: 0 0 12px;
  color: #b42318;
  font-size: 13px;
  line-height: 20px;
}

.map-playground__actions {
  display: flex;
  align-items: center;
}

.map-playground__actions .el-button {
  min-width: 72px;
  margin: 0 8px 0 0;
}

.map-playground__section :deep(.base-code-viewer__pre) {
  max-height: 260px;
}

@media (max-width: 1180px) {
  .map-playground__workspace {
    grid-template-columns: 168px minmax(380px, 1.5fr) minmax(300px, 1fr);
  }
}

@media (max-width: 767px) {
  .map-playground__mobile-selects {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
  }

  .map-playground__mobile-selects .el-select {
    flex: 1;
    min-width: 0;
  }

  .map-playground__mobile-selects .el-select:first-child {
    margin-right: 8px;
  }

  /* 移动端分类选择器保留足够的触控高度。 */
  .map-playground__mobile-selects :deep(.el-select__wrapper) {
    min-height: 44px;
  }

  .map-playground__workspace {
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: visible;
    border: 0;
  }

  .map-playground__navigation {
    display: none;
  }

  .map-playground__preview {
    order: 1;
    padding: 0;
    background: #ffffff;
  }

  .map-playground__map {
    height: clamp(360px, 58vh, 620px);
    min-height: 360px;
  }

  .map-playground__status {
    min-height: 44px;
  }

  .map-playground__panel {
    order: 2;
    overflow: visible;
    border: 1px solid #e4e7ec;
    border-radius: 6px;
  }

  .map-playground__mobile-panels {
    display: flex;
    width: 100%;
    padding: 8px;
    border-bottom: 1px solid #e4e7ec;
    box-sizing: border-box;
  }

  .map-playground__mobile-panels :deep(.el-radio-button) {
    flex: 1;
  }

  .map-playground__mobile-panels :deep(.el-radio-button__inner) {
    width: 100%;
    min-height: 44px;
    padding: 12px 8px;
  }

  .map-playground__section {
    padding: 14px 12px;
    border-bottom: 0;
  }

  .map-playground__section {
    display: none;
  }

  .map-playground__section.is-mobile-active {
    display: block;
  }

  .map-playground__section-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .map-playground__section-header strong {
    margin-bottom: 8px;
  }

  .map-playground__code-header {
    align-items: stretch;
    flex-direction: column;
  }

  .map-playground__code-header .map-playground__section-title {
    margin-bottom: 8px;
  }

  .map-playground__code-header :deep(.el-radio-group) {
    width: 100%;
  }

  .map-playground__code-header :deep(.el-radio-button) {
    flex: 1;
  }

  .map-playground__code-header :deep(.el-radio-button__inner) {
    width: 100%;
    min-height: 44px;
    line-height: 24px;
  }

  .map-playground__coordinate {
    align-items: stretch;
    flex-direction: column;
  }

  .map-playground__coordinate :deep(.el-input-number:first-child) {
    margin: 0 0 8px;
  }

  .map-playground__actions .el-button {
    flex: 1;
    min-width: 0;
    min-height: 44px;
  }

  .map-playground__field :deep(.el-input__wrapper),
  .map-playground__field :deep(.el-input-number),
  .map-playground__field :deep(.el-select__wrapper) {
    min-height: 44px;
  }
}
</style>
