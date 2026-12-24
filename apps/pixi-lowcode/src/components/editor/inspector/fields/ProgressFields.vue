<script setup lang="ts">
/**
 * 进度条节点专属属性：目标值、方向、轨道与填充色、圆角、标签显示与位置。
 */
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { ProgressNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: ProgressNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: ProgressNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'progress') fn(n);
  }, { coalesce });
}

const labelPosOptions = [
  { value: 'inside', label: '内部' },
  { value: 'right', label: '右侧' },
  { value: 'top', label: '上方' },
];
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">进度</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>目标值</span><em>{{ props.node.value }}%</em></div>
        <NumberInput :model-value="props.node.value" :min="0" :max="100" :step="1" suffix="%" @update:model-value="(v) => set('修改进度值', (n) => { n.value = v; })" />
        <div class="field-hint">配合「进度填充」动画（progress 属性 0→1）可让进度条从零增长到目标值。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>方向</span></div>
        <SegInput :model-value="props.node.orientation" :options="[{ value: 'horizontal', label: '水平' }, { value: 'vertical', label: '垂直' }]" @update:model-value="(v) => set('修改进度条方向', (n) => { n.orientation = v as ProgressNode['orientation']; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>轨道颜色</span></div>
        <ColorInput :model-value="props.node.trackColor" @update:model-value="(v) => set('修改轨道颜色', (n) => { n.trackColor = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>填充颜色</span></div>
        <ColorInput :model-value="props.node.fillColor" @update:model-value="(v) => set('修改填充颜色', (n) => { n.fillColor = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>渐变终点色</span></div>
        <ColorInput :model-value="props.node.fillColor2" @update:model-value="(v) => set('修改渐变颜色', (n) => { n.fillColor2 = v; })" />
        <div class="field-hint">与填充颜色相同则显示为纯色，不同则为水平/垂直渐变。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>圆角</span></div>
        <NumberInput :model-value="props.node.radius" :min="0" :max="2000" :step="1" suffix="px" @update:model-value="(v) => set('修改进度条圆角', (n) => { n.radius = v; })" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>百分比标签</span>
      <ToggleInput :model-value="props.node.showLabel" label="显示百分比标签" @update:model-value="(v) => set('切换进度标签', (n) => { n.showLabel = v; }, false)" />
    </div>
    <div v-if="props.node.showLabel" class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>标签位置</span></div>
        <SegInput :model-value="props.node.labelPosition" :options="labelPosOptions" @update:model-value="(v) => set('修改标签位置', (n) => { n.labelPosition = v as ProgressNode['labelPosition']; }, false)" />
        <div v-if="props.node.orientation === 'vertical'" class="field-hint">垂直进度条的标签固定显示在底部。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>标签颜色</span></div>
        <ColorInput :model-value="props.node.labelColor" @update:model-value="(v) => set('修改标签颜色', (n) => { n.labelColor = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>标签字号</span></div>
        <NumberInput :model-value="props.node.fontSize" :min="10" :max="80" :step="1" suffix="px" @update:model-value="(v) => set('修改标签字号', (n) => { n.fontSize = v; })" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
