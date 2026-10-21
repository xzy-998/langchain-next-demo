<template>
  <el-select-v2 v-if="virtual" v-model="value" v-bind="$attrs" :options="normalizedOptions" @change="changeValue" />
  <el-select v-else v-model="value" v-bind="$attrs" @change="changeValue">
    <el-option
      v-for="item in normalizedOptions"
      :key="String(item.value)"
      v-bind="item"
      :value="item.value"
      :label="item.label"
    />
  </el-select>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getDictData } from '@/api/common'

defineOptions({ inheritAttrs: false })

interface IOptionItem {
  label: string
  value: unknown
  [key: string]: unknown
}

type optionItem = IOptionItem | string | number | boolean

interface IProps {
  data?: optionItem[]
  dictCode?: string
  virtual?: boolean
}

const props = defineProps<IProps>()
const value = defineModel<unknown>('modelValue')
const options = ref<optionItem[]>([])
const emits = defineEmits<{
  (event: 'change', value: unknown): void
}>()

/** 把基础类型选项转换为统一的标签和值结构。 */
const normalizedOptions = computed<IOptionItem[]>(() => {
  return options.value.map((item) => {
    if (typeof item === 'object') return item
    return { label: String(item), value: item }
  })
})

/** 根据静态数据或字典编码刷新下拉选项。 */
async function loadOptions(): Promise<void> {
  if (!props.dictCode) {
    options.value = props.data || []
    return
  }

  try {
    const response = await getDictData({ type: props.dictCode })
    options.value = (response.data || []).map((item) => ({
      ...item,
      label: String(item.value ?? ''),
      value: item.code,
    }))
  } catch {
    options.value = []
  }
}

/** 转发下拉选项变化。 */
function changeValue(selectedValue: unknown): void {
  emits('change', selectedValue)
}

watch([() => props.data, () => props.dictCode], loadOptions, {
  immediate: true,
  deep: true,
})
</script>

<style lang="scss" scoped></style>
