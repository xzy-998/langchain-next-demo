<script setup lang="ts">
/**
 * 图片节点专属属性：素材选择、适配方式、圆角与边框。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import type { ImageNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: ImageNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: ImageNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'image') fn(n);
  }, { coalesce });
}

/** 可选的图片素材列表 */
const imageAssets = computed(() => store.project?.assets.filter((asset) => asset.kind === 'image') ?? []);
const assetOptions = computed(() => [
  { value: '', label: imageAssets.value.length > 0 ? '未选择素材' : '暂无图片，请在「素材」中上传' },
  ...imageAssets.value.map((asset) => ({ value: asset.id, label: asset.name })),
]);

const fitOptions = [
  { value: 'cover', label: '裁剪填满' },
  { value: 'contain', label: '完整显示' },
  { value: 'fill', label: '拉伸填满' },
];

const borderOpacity = computed(() => Math.round((props.node.border.opacity ?? 1) * 100));
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">图片</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>图片素材</span></div>
        <SelectInput :model-value="props.node.assetId" :options="assetOptions" @update:model-value="(v) => set('更换图片', (n) => { n.assetId = String(v); }, false)" />
        <div v-if="!props.node.assetId || imageAssets.length === 0" class="field-hint">
          还没有可用图片：请先在左侧「素材」标签或工具栏「图片」中上传，再回到这里选择。
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>适配方式</span></div>
        <SegInput :model-value="props.node.fit" :options="fitOptions" @update:model-value="(v) => set('修改图片适配', (n) => { n.fit = v as ImageNode['fit']; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>圆角</span></div>
        <NumberInput :model-value="props.node.radius" :min="0" :max="2000" :step="1" suffix="px" @update:model-value="(v) => set('修改图片圆角', (n) => { n.radius = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>图片替代文本</span></div>
        <TextInput :model-value="props.node.alt" placeholder="描述图片内容，供读屏与无障碍摘要使用" :maxlength="200" @update:model-value="(v) => set('修改图片替代文本', (n) => { n.alt = v; })" />
        <div class="field-hint">用于演示播放器与导出页面的读屏内容摘要，建议一句话说明图片表达的信息。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">边框</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>宽度</span></div>
          <NumberInput :model-value="props.node.border.width" :min="0" :max="60" :step="0.5" :precision="1" suffix="px" @update:model-value="(v) => set('修改图片边框', (n) => { n.border.width = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>不透明度</span></div>
          <NumberInput :model-value="borderOpacity" :min="0" :max="100" :step="5" suffix="%" @update:model-value="(v) => set('修改图片边框', (n) => { n.border.opacity = v / 100; })" />
        </div>
      </div>
      <div v-if="props.node.border.width > 0" class="field insp-row-space">
        <div class="field-label"><span>边框颜色</span></div>
        <ColorInput :model-value="props.node.border.color" @update:model-value="(v) => set('修改边框颜色', (n) => { n.border.color = v; })" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
