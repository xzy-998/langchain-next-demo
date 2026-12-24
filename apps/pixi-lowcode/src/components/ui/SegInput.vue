<script setup lang="ts">
/**
 * 分段选择控件：在少量互斥选项之间切换，可铺满所在行。
 */
export interface SegOption {
  value: string | number;
  label: string;
  icon?: string;
  title?: string;
}

const props = withDefaults(defineProps<{ modelValue: string | number; options: SegOption[]; block?: boolean }>(), {
  block: true,
});
const emit = defineEmits<{ (e: 'update:modelValue', value: string | number): void }>();
</script>

<template>
  <div class="seg" :class="{ 'seg-block': props.block }" role="radiogroup">
    <button
      v-for="option in props.options"
      :key="String(option.value)"
      type="button"
      class="seg-btn"
      :class="{ 'is-active': option.value === props.modelValue }"
      role="radio"
      :aria-checked="option.value === props.modelValue"
      :title="option.title"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
