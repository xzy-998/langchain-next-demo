<script setup lang="ts">
/**
 * 数值输入控件：支持步进按钮、滚轮微调与范围限制，失焦时才提交非法输入。
 */
import { computed, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: number;
    step?: number;
    min?: number;
    max?: number;
    suffix?: string;
    precision?: number;
    disabled?: boolean;
  }>(),
  { step: 1, min: -99999, max: 99999, suffix: '', precision: 0, disabled: false },
);
const emit = defineEmits<{ (e: 'update:modelValue', value: number): void }>();

const draft = ref(String(props.modelValue));
const focused = ref(false);

watch(
  () => props.modelValue,
  (value) => {
    if (!focused.value) draft.value = format(value);
  },
);

function round(value: number): number {
  const factor = Math.pow(10, Math.max(0, props.precision));
  return Math.round(value * factor) / factor;
}

function clampValue(value: number): number {
  const bounded = Math.max(props.min, Math.min(props.max, value));
  return round(bounded);
}

function format(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const fixed = props.precision > 0 ? value.toFixed(props.precision) : String(round(value));
  return props.precision > 0 ? fixed.replace(/\.?0+$/, '') || '0' : fixed;
}

/** 提交草稿数值：非法输入回退到当前值，合法输入按范围钳制 */
function commit(): void {
  const parsed = Number(draft.value);
  if (draft.value.trim() === '' || Number.isNaN(parsed)) {
    draft.value = format(props.modelValue);
    return;
  }
  const next = clampValue(parsed);
  draft.value = format(next);
  if (next !== props.modelValue) emit('update:modelValue', next);
}

function onInput(event: Event): void {
  draft.value = (event.target as HTMLInputElement).value;
}

function onFocus(): void {
  focused.value = true;
}

function onBlur(): void {
  focused.value = false;
  commit();
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    (event.target as HTMLInputElement).blur();
  } else if (event.key === 'Escape') {
    draft.value = format(props.modelValue);
    (event.target as HTMLInputElement).blur();
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    const delta = (event.key === 'ArrowUp' ? 1 : -1) * props.step * (event.shiftKey ? 10 : 1);
    const next = clampValue(props.modelValue + delta);
    draft.value = format(next);
    if (next !== props.modelValue) emit('update:modelValue', next);
  }
}

/** 滚轮在聚焦时以较细步长调整数值 */
function onWheel(event: WheelEvent): void {
  if (props.disabled) return;
  if (document.activeElement !== event.target) return;
  event.preventDefault();
  const delta = (event.deltaY < 0 ? 1 : -1) * props.step;
  const next = clampValue(props.modelValue + delta);
  if (next !== props.modelValue) {
    draft.value = format(next);
    emit('update:modelValue', next);
  }
}

const inputWidth = computed(() => `${Math.max(3, draft.value.length + 1)}ch`);
</script>

<template>
  <div class="num-input" :class="{ 'is-disabled': disabled }">
    <input
      class="input input-sm input-number num-field"
      type="text"
      inputmode="decimal"
      :value="draft"
      :style="{ width: inputWidth }"
      :disabled="disabled"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeydown"
      @wheel="onWheel"
    />
    <span v-if="suffix" class="num-suffix">{{ suffix }}</span>
  </div>
</template>

<style scoped>
.num-input {
  display: flex;
  align-items: center;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: var(--radius-s);
  background: #fff;
  min-width: 0;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.num-input:hover {
  border-color: #c5d3cd;
}
.num-input:focus-within {
  border-color: var(--pine-3);
  box-shadow: 0 0 0 3px rgba(29, 92, 84, 0.14);
}
.num-input.is-disabled {
  background: var(--paper-2);
  opacity: 0.7;
}
.num-field {
  flex: 1;
  min-width: 0;
  height: 26px;
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none !important;
  text-align: left;
  outline: none;
}
.num-suffix {
  flex: none;
  margin-left: 4px;
  font-size: 11px;
  color: var(--faint);
  font-family: var(--font-ui);
}
</style>
