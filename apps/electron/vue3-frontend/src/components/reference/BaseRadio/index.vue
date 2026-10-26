<template>
  <el-radio-group v-model="value" v-bind="$attrs" @change="changeValue">
    <el-radio v-for="item in normalizedOptions" :key="String(item.value)" :value="item.value">
      {{ item.label }}
    </el-radio>
  </el-radio-group>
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

/** 根据静态数据或字典编码刷新单选项。 */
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

/** 转发单选值变化。 */
function changeValue(selectedValue: unknown): void {
  emits('change', selectedValue)
}

watch([() => props.data, () => props.dictCode], loadOptions, {
  immediate: true,
  deep: true,
})
</script>

<style lang="scss" scoped></style>
