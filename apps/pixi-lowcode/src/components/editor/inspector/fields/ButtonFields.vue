<script setup lang="ts">
/**
 * 按钮节点专属属性：文字与图标、配色、字号字重、圆角边框与悬停反馈效果。
 */
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import type { ButtonHoverEffect, ButtonNode } from '@/shared/types';
import IconPickerField from '../IconPickerField.vue';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: ButtonNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: ButtonNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'button') fn(n);
  }, { coalesce });
}

const weightOptions = [
  { value: 400, label: '常规 400' },
  { value: 500, label: '中等 500' },
  { value: 600, label: '半粗 600' },
  { value: 700, label: '粗体 700' },
  { value: 800, label: '特粗 800' },
];

const hoverOptions: { value: ButtonHoverEffect; label: string; title: string }[] = [
  { value: 'none', label: '无', title: '没有悬停反馈' },
  { value: 'lift', label: '上浮', title: '悬停时轻微上浮并加深阴影' },
  { value: 'scale', label: '放大', title: '悬停时轻微放大' },
  { value: 'glow', label: '发光', title: '悬停时外圈发光' },
];

const iconPosOptions = [
  { value: 'left', label: '图标在左' },
  { value: 'right', label: '图标在右' },
];
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">按钮内容</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>按钮文字</span></div>
        <TextInput :model-value="props.node.label" placeholder="按钮文字" :maxlength="30" @update:model-value="(v) => set('编辑按钮文字', (n) => { n.label = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>图标</span></div>
        <IconPickerField :model-value="props.node.icon" allow-empty placeholder="不使用图标" @update:model-value="(v) => set('修改按钮图标', (n) => { n.icon = v; }, false)" />
      </div>
      <div v-if="props.node.icon" class="field insp-row-space">
        <div class="field-label"><span>图标位置</span></div>
        <SegInput :model-value="props.node.iconPosition" :options="iconPosOptions" @update:model-value="(v) => set('修改图标位置', (n) => { n.iconPosition = v as ButtonNode['iconPosition']; }, false)" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>背景色</span></div>
        <ColorInput :model-value="props.node.style.background" @update:model-value="(v) => set('修改按钮背景', (n) => { n.style.background = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>悬停背景色</span></div>
        <ColorInput :model-value="props.node.style.hoverBackground" @update:model-value="(v) => set('修改悬停背景', (n) => { n.style.hoverBackground = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>文字颜色</span></div>
        <ColorInput :model-value="props.node.style.textColor" @update:model-value="(v) => set('修改按钮文字颜色', (n) => { n.style.textColor = v; })" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>字号</span></div>
          <NumberInput :model-value="props.node.style.fontSize" :min="8" :max="120" :step="1" suffix="px" @update:model-value="(v) => set('修改按钮字号', (n) => { n.style.fontSize = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>字重</span></div>
          <SelectInput :model-value="props.node.style.fontWeight" :options="weightOptions" @update:model-value="(v) => set('修改按钮字重', (n) => { n.style.fontWeight = Number(v); }, false)" />
        </div>
        <div class="field">
          <div class="field-label"><span>圆角</span></div>
          <NumberInput :model-value="props.node.style.radius" :min="0" :max="2000" :step="1" suffix="px" @update:model-value="(v) => set('修改按钮圆角', (n) => { n.style.radius = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>左右内边距</span></div>
          <NumberInput :model-value="props.node.style.paddingX" :min="0" :max="160" :step="1" suffix="px" @update:model-value="(v) => set('修改按钮内边距', (n) => { n.style.paddingX = v; })" />
        </div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">边框与悬停</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>边框宽度</span></div>
          <NumberInput :model-value="props.node.style.borderWidth" :min="0" :max="20" :step="0.5" :precision="1" suffix="px" @update:model-value="(v) => set('修改按钮边框', (n) => { n.style.borderWidth = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>边框颜色</span></div>
          <ColorInput :model-value="props.node.style.borderColor" @update:model-value="(v) => set('修改按钮边框颜色', (n) => { n.style.borderColor = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>悬停效果</span></div>
        <SegInput :model-value="props.node.hoverEffect" :options="hoverOptions.map((item) => ({ value: item.value, label: item.label, title: item.title }))" @update:model-value="(v) => set('修改悬停效果', (n) => { n.hoverEffect = v as ButtonHoverEffect; }, false)" />
        <div class="field-hint">为按钮添加点击交互：切到「交互」标签，设置点击后跳转页面、显示节点或播放动画。</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
