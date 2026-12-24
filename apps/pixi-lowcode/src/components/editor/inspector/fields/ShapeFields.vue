<script setup lang="ts">
/**
 * 形状节点专属属性：形状类型、填充与描边、圆角、边数、星形内径与线条箭头端点。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import FillInput from '@/components/ui/FillInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { ShapeKind, ShapeNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: ShapeNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: ShapeNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'shape') fn(n);
  }, { coalesce });
}

const shapeOptions: { value: ShapeKind; label: string }[] = [
  { value: 'rect', label: '矩形' },
  { value: 'roundRect', label: '圆角矩形' },
  { value: 'ellipse', label: '椭圆' },
  { value: 'triangle', label: '三角形' },
  { value: 'diamond', label: '菱形' },
  { value: 'star', label: '星形' },
  { value: 'polygon', label: '多边形' },
  { value: 'bubble', label: '对话气泡' },
  { value: 'chevron', label: '燕尾形' },
  { value: 'line', label: '线条' },
  { value: 'arrow', label: '箭头' },
];

const isLine = computed(() => props.node.shape === 'line' || props.node.shape === 'arrow');
const supportsRadius = computed(() => ['rect', 'roundRect', 'bubble', 'triangle', 'star', 'chevron'].includes(props.node.shape));
const supportsSides = computed(() => props.node.shape === 'polygon' || props.node.shape === 'star');

/** 描边不透明度百分比 */
const strokeOpacity = computed(() => Math.round((props.node.stroke.opacity ?? 1) * 100));
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">形状</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>形状类型</span></div>
        <SelectInput :model-value="props.node.shape" :options="shapeOptions" @update:model-value="(v) => set('修改形状类型', (n) => { n.shape = v as ShapeKind; }, false)" />
      </div>
      <div v-if="!isLine" class="insp-row-space">
        <div class="field-label"><span>填充</span></div>
        <FillInput :model-value="props.node.fill" @update:model-value="(v) => set('修改填充', (n) => { n.fill = v; })" />
      </div>
      <div v-if="supportsRadius" class="field insp-row-space">
        <div class="field-label"><span>圆角</span></div>
        <NumberInput :model-value="props.node.radius" :min="0" :max="2000" :step="1" suffix="px" @update:model-value="(v) => set('修改圆角', (n) => { n.radius = v; })" />
      </div>
      <div v-if="supportsSides" class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>边数 / 角数</span></div>
          <NumberInput :model-value="props.node.sides" :min="3" :max="12" :step="1" @update:model-value="(v) => set('修改边数', (n) => { n.sides = Math.round(v); })" />
        </div>
        <div v-if="props.node.shape === 'star'" class="field">
          <div class="field-label"><span>内径比例</span></div>
          <NumberInput :model-value="props.node.innerRadius" :min="0.15" :max="0.9" :step="0.05" :precision="2" @update:model-value="(v) => set('修改星形内径', (n) => { n.innerRadius = v; })" />
        </div>
      </div>
      <template v-if="isLine">
        <div class="field insp-row-space">
          <div class="field-label">
            <span>起点带箭头</span>
            <ToggleInput :model-value="props.node.arrowStart" label="切换起点箭头" @update:model-value="(v) => set('修改箭头', (n) => { n.arrowStart = v; }, false)" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label">
            <span>终点带箭头</span>
            <ToggleInput :model-value="props.node.arrowEnd" label="切换终点箭头" @update:model-value="(v) => set('修改箭头', (n) => { n.arrowEnd = v; }, false)" />
          </div>
        </div>
        <div class="field-hint">线条与箭头使用「描边」作为颜色与粗细；配合「线条绘制」动画可按进度画出。</div>
      </template>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">描边</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>宽度</span></div>
          <NumberInput :model-value="props.node.stroke.width" :min="0" :max="80" :step="0.5" :precision="1" suffix="px" @update:model-value="(v) => set('修改描边', (n) => { n.stroke.width = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>不透明度</span></div>
          <NumberInput :model-value="strokeOpacity" :min="0" :max="100" :step="5" suffix="%" @update:model-value="(v) => set('修改描边', (n) => { n.stroke.opacity = v / 100; })" />
        </div>
      </div>
      <div v-if="props.node.stroke.width > 0" class="field insp-row-space">
        <div class="field-label"><span>描边颜色</span></div>
        <ColorInput :model-value="props.node.stroke.color" @update:model-value="(v) => set('修改描边颜色', (n) => { n.stroke.color = v; })" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
