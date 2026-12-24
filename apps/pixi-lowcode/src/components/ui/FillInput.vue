<script setup lang="ts">
/**
 * 填充样式编辑：在无填充、纯色与线性渐变之间切换，并编辑颜色、渐变角度与不透明度。
 */
import { computed } from 'vue';
import type { FillStyle } from '@/shared/types';
import ColorInput from './ColorInput.vue';
import NumberInput from './NumberInput.vue';
import SegInput from './SegInput.vue';

const props = defineProps<{ modelValue: FillStyle }>();
const emit = defineEmits<{ (e: 'update:modelValue', value: FillStyle): void }>();

/** 更新局部字段并发出新对象 */
function patch(partial: Partial<FillStyle>): void {
  emit('update:modelValue', { ...props.modelValue, ...partial });
}

const typeOptions = [
  { value: 'none', label: '无' },
  { value: 'solid', label: '纯色' },
  { value: 'linear', label: '渐变' },
];

/** 将 0~1 的不透明度显示为百分比 */
const opacityPercent = computed({
  get: () => Math.round((props.modelValue.opacity ?? 1) * 100),
  set: (value: number) => patch({ opacity: Math.max(0, Math.min(100, value)) / 100 }),
});
</script>

<template>
  <div class="fill-input">
    <SegInput :model-value="props.modelValue.type" :options="typeOptions" @update:model-value="(v) => patch({ type: v as FillStyle['type'] })" />
    <div v-if="props.modelValue.type !== 'none'" class="fill-rows">
      <div class="fill-row">
        <span class="fill-label">{{ props.modelValue.type === 'linear' ? '起始色' : '颜色' }}</span>
        <ColorInput :model-value="props.modelValue.color" @update:model-value="(v) => patch({ color: v })" />
      </div>
      <div v-if="props.modelValue.type === 'linear'" class="fill-row">
        <span class="fill-label">结束色</span>
        <ColorInput :model-value="props.modelValue.color2 || props.modelValue.color" @update:model-value="(v) => patch({ color2: v })" />
      </div>
      <div v-if="props.modelValue.type === 'linear'" class="fill-row">
        <span class="fill-label">角度</span>
        <div class="fill-angle">
          <NumberInput :model-value="props.modelValue.angle ?? 0" :min="0" :max="360" :step="5" suffix="°" @update:model-value="(v) => patch({ angle: v })" />
          <button
            v-for="preset in [0, 90, 135, 180, 270]"
            :key="preset"
            type="button"
            class="angle-chip"
            :class="{ 'is-active': (props.modelValue.angle ?? 0) === preset }"
            :title="`角度 ${preset}°`"
            @click="patch({ angle: preset })"
          >
            {{ preset }}°
          </button>
        </div>
      </div>
      <div class="fill-row">
        <span class="fill-label">不透明</span>
        <NumberInput :model-value="opacityPercent" :min="0" :max="100" :step="5" suffix="%" @update:model-value="(v) => (opacityPercent = v)" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.fill-rows {
  margin-top: 8px;
}
.fill-row {
  display: flex;
  align-items: center;
  margin-top: 6px;
}
.fill-label {
  width: 52px;
  flex: none;
  font-size: 12px;
  color: var(--muted);
}
.fill-row > :last-child {
  flex: 1;
  min-width: 0;
}
.fill-angle {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}
.fill-angle > :first-child {
  width: 78px;
  flex: none;
}
.angle-chip {
  height: 24px;
  padding: 0 7px;
  margin-left: 4px;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: #fff;
  color: var(--muted);
  font-size: 11px;
  font-family: var(--font-mono);
  cursor: pointer;
}
.angle-chip:hover {
  color: var(--text);
  border-color: #bfcfc8;
}
.angle-chip.is-active {
  background: var(--pine);
  border-color: var(--pine);
  color: #fff;
}
</style>
