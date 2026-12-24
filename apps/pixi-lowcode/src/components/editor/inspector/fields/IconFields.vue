<script setup lang="ts">
/**
 * 图标节点专属属性：内置图标选择、线条颜色与粗细、背景与圆角。
 */
import ColorInput from '@/components/ui/ColorInput.vue';
import FillInput from '@/components/ui/FillInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import type { IconNode } from '@/shared/types';
import IconPickerField from '../IconPickerField.vue';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: IconNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: IconNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'icon') fn(n);
  }, { coalesce });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">图标</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>内置图标</span></div>
        <IconPickerField :model-value="props.node.icon" @update:model-value="(v) => set('更换图标', (n) => { n.icon = v; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>线条颜色</span></div>
        <ColorInput :model-value="props.node.color" @update:model-value="(v) => set('修改图标颜色', (n) => { n.color = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>线条粗细</span></div>
        <NumberInput :model-value="props.node.strokeWidth" :min="0.5" :max="6" :step="0.25" :precision="2" @update:model-value="(v) => set('修改图标线宽', (n) => { n.strokeWidth = v; })" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">图标背景</div>
    <div class="insp-section-body">
      <FillInput :model-value="props.node.background" @update:model-value="(v) => set('修改图标背景', (n) => { n.background = v; })" />
      <div v-if="props.node.background.type !== 'none'" class="field insp-row-space">
        <div class="field-label"><span>背景圆角</span></div>
        <NumberInput :model-value="props.node.radius" :min="0" :max="2000" :step="1" suffix="px" @update:model-value="(v) => set('修改背景圆角', (n) => { n.radius = v; })" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
