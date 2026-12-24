<script setup lang="ts">
/**
 * 开关控件：以滑动开关呈现布尔值。
 */
const props = withDefaults(defineProps<{ modelValue: boolean; label?: string; disabled?: boolean }>(), {
  label: '',
  disabled: false,
});
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>();
</script>

<template>
  <button
    type="button"
    class="switch"
    :class="{ 'is-on': props.modelValue }"
    role="switch"
    :aria-checked="props.modelValue"
    :aria-label="props.label || '切换开关'"
    :disabled="props.disabled"
    @click="emit('update:modelValue', !props.modelValue)"
  ></button>
</template>
