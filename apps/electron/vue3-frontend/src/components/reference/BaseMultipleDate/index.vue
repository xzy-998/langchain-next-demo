<template>
  <div class="base-multiple-date" :class="mode ? `mode-${mode}` : ''">
    <div v-if="modelOptions.length > 1" class="date-tabs">
      <button
        v-for="item in modelOptions"
        :key="item.key"
        type="button"
        class="date-tab"
        :class="{ 'is-active': item.active }"
        @click="changeTab(item)"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="picker-content">
      <el-date-picker
        v-if="activeTab.type === 'date'"
        :key="activeTab.key"
        v-model="value"
        popper-class="popper-multiple-date"
        type="date"
        :size="size"
        :clearable="clearable"
        :editable="editable"
        value-format="YYYY-MM-DD"
        placeholder="请选择"
        @focus="changePickerPosition"
        @change="pickerChange"
      />
      <el-date-picker
        v-else-if="activeTab.type === 'month'"
        :key="activeTab.key"
        v-model="value"
        popper-class="popper-multiple-month"
        type="month"
        :size="size"
        :clearable="clearable"
        :editable="editable"
        value-format="YYYY-MM"
        placeholder="请选择"
        @focus="changePickerPosition"
        @change="pickerChange"
      />
      <el-date-picker
        v-else
        :key="activeTab.key"
        v-model="value"
        popper-class="popper-multiple-year"
        type="year"
        :size="size"
        :clearable="clearable"
        :editable="editable"
        value-format="YYYY"
        placeholder="请选择"
        @focus="changePickerPosition"
        @change="pickerChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import dayjs from 'dayjs'
import type { IMultipleDateOptionItem } from '@/components/types'

interface IProps {
  clearable?: boolean
  size?: 'small' | 'large'
  mode?: 'dark' | 'overview'
  editable?: boolean
}

withDefaults(defineProps<IProps>(), {
  clearable: true,
  editable: true,
})

const modelOptions = defineModel<IMultipleDateOptionItem[]>('options', { default: () => [] })
const value = defineModel<string>('modelValue', { default: '' })
const emits = defineEmits<{
  (event: 'change', value: string): void
}>()

/** 获取当前激活的日期类型，空配置时使用日选择作为兜底。 */
const activeTab = computed<IMultipleDateOptionItem>(() => {
  return modelOptions.value.find((item) => item.active)
    || findOptionByValue()
    || modelOptions.value[0]
    || { key: 'date', label: '日', type: 'date', active: true }
})

/** 根据当前值的格式寻找匹配的日、月或年选项。 */
function findOptionByValue(): IMultipleDateOptionItem | undefined {
  const segmentCount = value.value ? value.value.split('-').length : 0
  if (segmentCount === 1) return modelOptions.value.find((item) => item.type === 'year')
  if (segmentCount === 2) return modelOptions.value.find((item) => item.type === 'month')
  if (segmentCount === 3) return modelOptions.value.find((item) => item.type === 'date')
  return undefined
}

/** 确保选项列表始终存在且只有一个激活项。 */
function normalizeActiveOption(): void {
  if (!modelOptions.value.length) {
    modelOptions.value = [{ key: 'date', label: '日', type: 'date', active: true }]
    return
  }
  const selected = activeTab.value
  const activeList = modelOptions.value.filter((item) => item.active)
  if (activeList.length === 1 && activeList[0]?.key === selected.key) return
  modelOptions.value = modelOptions.value.map((item) => ({
    ...item,
    active: item.key === selected.key,
  }))
}

/** 全屏显示时把日期弹层移动到全屏元素内部。 */
function changePickerPosition(): void {
  if (!document.fullscreenElement) return
  const classNames = ['popper-multiple-date', 'popper-multiple-month', 'popper-multiple-year']
  classNames.forEach((className) => {
    document.querySelectorAll(`div[id^=el-popper-container] .${className}`).forEach((item) => {
      document.fullscreenElement?.appendChild(item)
    })
  })
}

/** 切换日期类型并生成该类型的当前日期值。 */
function changeTab(item: IMultipleDateOptionItem): void {
  if (item.active) return
  modelOptions.value = modelOptions.value.map((option) => ({
    ...option,
    active: option.key === item.key,
  }))

  const formatMap = {
    date: 'YYYY-MM-DD',
    month: 'YYYY-MM',
    year: 'YYYY',
  }
  value.value = dayjs().format(formatMap[item.type])
  emits('change', value.value)
}

/** 日期控件值变化后转发统一 change 事件。 */
function pickerChange(selectedValue: string | null): void {
  emits('change', selectedValue || '')
}

/** 注册全屏状态监听。 */
function mountFullscreenListener(): void {
  document.addEventListener('fullscreenchange', changePickerPosition)
}

/** 移除全屏状态监听。 */
function clearFullscreenListener(): void {
  document.removeEventListener('fullscreenchange', changePickerPosition)
}

watch([modelOptions, value], normalizeActiveOption, { immediate: true, deep: true })
onMounted(mountFullscreenListener)
onBeforeUnmount(clearFullscreenListener)
</script>

<style lang="scss" scoped>
.base-multiple-date {
  display: flex;
  align-items: center;
  width: 100%;
}

.date-tabs {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.date-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 36px;
  height: 32px;
  margin-right: 8px;
  padding: 0 8px;
  border: 0;
  border-radius: 3px;
  color: rgba(51, 51, 51, 0.7);
  background: #f0f2f5;
  font-size: 14px;
  cursor: pointer;
}

.date-tab.is-active {
  color: #fff;
  background: #1560d1;
}

.picker-content {
  min-width: 0;
  flex: 1;
}

.picker-content :deep(.el-date-editor) {
  width: 100%;
}

.mode-dark .date-tab,
.mode-overview .date-tab {
  width: auto;
  min-width: 0;
  height: auto;
  padding: 0;
  color: #629fe5;
  background: transparent;
}

.mode-dark .date-tab.is-active,
.mode-overview .date-tab.is-active {
  color: #fff;
  text-shadow: 0 0 10px rgba(98, 159, 229, 0.8);
}

.mode-dark :deep(.el-input__wrapper),
.mode-overview :deep(.el-input__wrapper) {
  border: 1px solid rgba(1, 194, 251, 0.2);
  border-radius: 0;
  background: rgba(1, 194, 251, 0.07);
  box-shadow: none;
}

.mode-dark :deep(.el-input__inner),
.mode-overview :deep(.el-input__inner) {
  color: #fff;
}
</style>
