<script setup lang="ts">
/**
 * 颜色输入控件：支持取色器、十六进制文本输入与常用色板快捷选择。
 */
import { computed, ref, watch } from 'vue';
import { COLOR_SWATCHES, normalizeHex } from '@/shared/palette';

const props = withDefaults(defineProps<{ modelValue: string; allowClear?: boolean; compact?: boolean }>(), {
  allowClear: false,
  compact: false,
});
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const text = ref(props.modelValue || '#000000');
const textFocused = ref(false);
const paletteOpen = ref(false);

watch(
  () => props.modelValue,
  (value) => {
    if (!textFocused.value) text.value = value || '#000000';
  },
);

/** 当前颜色是否可解析，用于取色器显示 */
const pickerValue = computed(() => normalizeHex(props.modelValue || '#000000', '#000000'));

/** 取色器变更时同步 */
function onPick(event: Event): void {
  const value = (event.target as HTMLInputElement).value;
  text.value = value;
  emit('update:modelValue', value.toLowerCase());
}

/** 文本输入时宽松同步：合法十六进制立即生效 */
function onTextInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value;
  text.value = value;
  if (/^#?[0-9a-fA-F]{3}$/.test(value.trim()) || /^#?[0-9a-fA-F]{6}$/.test(value.trim())) {
    emit('update:modelValue', normalizeHex(value));
  }
}

function onFocus(): void {
  textFocused.value = true;
}

function onBlur(): void {
  textFocused.value = false;
  text.value = normalizeHex(props.modelValue || '#000000', '#000000');
}

/** 选中色板颜色 */
function pickSwatch(color: string): void {
  text.value = color;
  emit('update:modelValue', color);
  paletteOpen.value = false;
}
</script>

<template>
  <div class="color-input" :class="{ 'is-compact': compact }">
    <label class="color-picker" :style="{ background: pickerValue }">
      <input type="color" :value="pickerValue" aria-label="选择颜色" @input="onPick" />
    </label>
    <div class="color-text-wrap">
      <input
        class="input input-sm input-number color-text"
        :value="text"
        spellcheck="false"
        maxlength="9"
        aria-label="颜色十六进制值"
        @input="onTextInput"
        @focus="onFocus"
        @blur="onBlur"
      />
      <button
        type="button"
        class="color-swatch-btn"
        :class="{ 'is-open': paletteOpen }"
        aria-label="打开色板"
        @click="paletteOpen = !paletteOpen"
      >
        <span class="color-swatch-grid" aria-hidden="true">
          <i></i><i></i><i></i><i></i>
        </span>
      </button>
      <button
        v-if="allowClear"
        type="button"
        class="color-clear-btn"
        title="清除颜色"
        aria-label="清除颜色"
        @click="emit('update:modelValue', '')"
      >
        ×
      </button>
    </div>
    <div v-if="paletteOpen" class="color-popover" @mouseleave="paletteOpen = false">
      <button
        v-for="color in COLOR_SWATCHES"
        :key="color"
        type="button"
        class="color-pop-btn"
        :style="{ background: color }"
        :title="color"
        :aria-label="`选择颜色 ${color}`"
        @click="pickSwatch(color)"
      ></button>
    </div>
  </div>
</template>

<style scoped>
.color-input {
  position: relative;
  display: flex;
  align-items: center;
}
.color-picker {
  position: relative;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 6px;
  border: 1px solid rgba(14, 27, 28, 0.16);
  overflow: hidden;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25);
}
.color-picker input {
  position: absolute;
  inset: -6px;
  width: calc(100% + 12px);
  height: calc(100% + 12px);
  opacity: 0;
  cursor: pointer;
  padding: 0;
  border: none;
}
.color-text-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  margin-left: 6px;
  display: flex;
  align-items: center;
}
.color-text {
  padding-right: 54px;
  text-transform: lowercase;
  height: 28px;
}
.color-swatch-btn {
  position: absolute;
  right: 3px;
  top: 3px;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: var(--muted);
}
.color-swatch-btn:hover,
.color-swatch-btn.is-open {
  background: var(--paper-2);
  color: var(--text);
}
.color-clear-btn {
  position: absolute;
  right: 26px;
  top: 3px;
  width: 20px;
  height: 22px;
  border: none;
  background: transparent;
  color: var(--faint);
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
  padding: 0;
  border-radius: 4px;
}
.color-clear-btn:hover {
  color: var(--danger);
  background: var(--danger-soft);
}
.color-swatch-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 10px;
  height: 10px;
  margin: -1px;
}
.color-swatch-grid i {
  width: 5px;
  height: 5px;
}
.color-swatch-grid i:nth-child(1) { background: #f4b740; }
.color-swatch-grid i:nth-child(2) { background: #5fd3c4; }
.color-swatch-grid i:nth-child(3) { background: #ff7a59; }
.color-swatch-grid i:nth-child(4) { background: #2457f5; }
.color-popover {
  position: absolute;
  z-index: 60;
  top: calc(100% + 6px);
  left: 0;
  width: 224px;
  padding: 8px;
  display: flex;
  flex-wrap: wrap;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: var(--shadow-1);
}
.color-pop-btn {
  width: 20px;
  height: 20px;
  margin: 2px;
  border-radius: 5px;
  border: 1px solid rgba(14, 27, 28, 0.14);
  cursor: pointer;
  padding: 0;
  transition: transform 0.1s ease;
}
.color-pop-btn:hover {
  transform: scale(1.16);
}
.color-input.is-compact .color-picker {
  width: 24px;
  height: 24px;
}
.color-input.is-compact .color-text {
  height: 24px;
  font-size: 11px;
}
</style>
