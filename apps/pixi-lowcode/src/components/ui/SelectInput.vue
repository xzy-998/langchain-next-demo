<script setup lang="ts">
/**
 * 下拉选择控件：接收 { value, label } 选项列表，值是字符串或数字。
 */
export interface SelectOption {
  value: string | number;
  label: string;
}

const props = withDefaults(
  defineProps<{ modelValue: string | number; options: SelectOption[]; placeholder?: string; disabled?: boolean }>(),
  { placeholder: '请选择', disabled: false },
);
const emit = defineEmits<{ (e: 'update:modelValue', value: string | number): void }>();

/** 变更时保持与选项值相同的类型（数字选项返回数字） */
function onChange(event: Event): void {
  const raw = (event.target as HTMLSelectElement).value;
  const matched = props.options.find((option) => String(option.value) === raw);
  emit('update:modelValue', matched ? matched.value : raw);
}
</script>

<template>
  <select class="select" :value="String(props.modelValue ?? '')" :disabled="props.disabled" @change="onChange">
    <option v-if="props.placeholder && !props.options.some((o) => String(o.value) === String(props.modelValue ?? ''))" value="" disabled>
      {{ props.placeholder }}
    </option>
    <option v-for="option in props.options" :key="String(option.value)" :value="String(option.value)">
      {{ option.label }}
    </option>
  </select>
</template>
