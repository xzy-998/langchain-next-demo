<script setup lang="ts">
/**
 * 文本输入控件：单行输入或自适应高度多行输入。
 */
import { nextTick, ref } from 'vue';

const props = withDefaults(
  defineProps<{ modelValue: string; placeholder?: string; multiline?: boolean; rows?: number; maxlength?: number }>(),
  { placeholder: '', multiline: false, rows: 2, maxlength: 4000 },
);
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const area = ref<HTMLTextAreaElement | null>(null);

function onInput(event: Event): void {
  emit('update:modelValue', (event.target as HTMLInputElement | HTMLTextAreaElement).value);
}

/** 多行模式下按内容自动调整高度 */
function autosize(): void {
  const el = area.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${Math.min(360, Math.max(56, el.scrollHeight))}px`;
}

function onKeydown(event: KeyboardEvent): void {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    emit('update:modelValue', (event.target as HTMLTextAreaElement).value);
    (event.target as HTMLTextAreaElement).blur();
  }
  void nextTick(autosize);
}

defineExpose({ autosize });
</script>

<template>
  <textarea
    v-if="props.multiline"
    ref="area"
    class="textarea text-area"
    :value="props.modelValue"
    :placeholder="props.placeholder"
    :maxlength="props.maxlength"
    :rows="props.rows"
    @input="onInput"
    @focus="autosize"
    @keydown="onKeydown"
  ></textarea>
  <input
    v-else
    class="input text-single"
    type="text"
    :value="props.modelValue"
    :placeholder="props.placeholder"
    :maxlength="props.maxlength"
    @input="onInput"
  />
</template>

<style scoped>
.text-area {
  min-height: 56px;
  resize: vertical;
}
</style>
