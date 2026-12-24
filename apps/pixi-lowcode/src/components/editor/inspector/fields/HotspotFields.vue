<script setup lang="ts">
/**
 * 热点节点专属属性：标签文字、提示内容、颜色、标签方位、脉冲动画与气泡宽度。
 */
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { HotspotNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: HotspotNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: HotspotNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'hotspot') fn(n);
  }, { coalesce });
}

const posOptions = [
  { value: 'right', label: '右侧' },
  { value: 'left', label: '左侧' },
  { value: 'top', label: '上方' },
  { value: 'bottom', label: '下方' },
];
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">热点内容</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>标签文字</span></div>
        <TextInput :model-value="props.node.label" placeholder="如 点击查看" :maxlength="18" @update:model-value="(v) => set('修改热点标签', (n) => { n.label = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>提示说明</span><em>{{ props.node.tip.length }} 字</em></div>
        <TextInput :model-value="props.node.tip" multiline placeholder="点击热点后弹出的说明文字" @update:model-value="(v) => set('修改热点说明', (n) => { n.tip = v; })" />
        <div class="field-hint">在演示或预览中点击热点会弹出说明气泡，再次点击或点击空白处关闭。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>热点颜色</span></div>
        <ColorInput :model-value="props.node.color" @update:model-value="(v) => set('修改热点颜色', (n) => { n.color = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>标签文字颜色</span></div>
        <ColorInput :model-value="props.node.labelColor" @update:model-value="(v) => set('修改热点标签颜色', (n) => { n.labelColor = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>标签方位</span></div>
        <SegInput :model-value="props.node.labelPosition" :options="posOptions" @update:model-value="(v) => set('修改标签方位', (n) => { n.labelPosition = v as HotspotNode['labelPosition']; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label">
          <span>脉冲扩散动画</span>
          <ToggleInput :model-value="props.node.pulse" label="切换热点脉冲" @update:model-value="(v) => set('切换热点脉冲', (n) => { n.pulse = v; }, false)" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>提示气泡宽度</span></div>
        <NumberInput :model-value="props.node.tipWidth" :min="160" :max="640" :step="10" suffix="px" @update:model-value="(v) => set('修改气泡宽度', (n) => { n.tipWidth = v; })" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
