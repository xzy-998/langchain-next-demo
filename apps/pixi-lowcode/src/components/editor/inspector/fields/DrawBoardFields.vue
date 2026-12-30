<script setup lang="ts">
/**
 * 学生画板节点专属属性：标题、提示、底图与透明度、完成变量与文案、撤销/橡皮/回放开关、画笔与画板样式。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { DrawBoardNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: DrawBoardNode }>();
const store = useEditorStore();

/** 修改画板节点属性（进入撤销历史） */
function set(label: string, fn: (n: DrawBoardNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'drawBoard') fn(n);
  }, { coalesce });
}

/** 可回写完成标记的变量选项 */
const variableOptions = computed(() => [
  { value: '', label: '不写入变量' },
  ...(store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })),
]);

/** 图片素材选项（底图） */
const imageOptions = computed(() => {
  const images = (store.project?.assets ?? []).filter((asset) => asset.kind === 'image');
  return [{ value: '', label: images.length > 0 ? '纯色画布（无底图）' : '暂无图片素材' }, ...images.map((asset) => ({ value: asset.id, label: asset.name }))];
});

/** 修改可选笔色列表：逗号/空白分隔，最多 6 色，每项须为 #RRGGBB */
function setBrushColors(text: string): void {
  const colors = text
    .split(/[,，\s]+/)
    .map((item) => item.trim())
    .filter((item) => /^#[0-9a-fA-F]{6}$/.test(item))
    .slice(0, 6);
  set('修改画板笔色', (n) => {
    n.style.brushColors = colors.length > 0 ? colors : [n.style.defaultBrush];
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">学生画板</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>标题</span></div>
        <TextInput :model-value="props.node.title" placeholder="如 画出你的解题思路" :maxlength="24" @update:model-value="(v) => set('修改画板标题', (n) => { n.title = v.slice(0, 24); })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>提示语</span></div>
        <TextInput :model-value="props.node.prompt" multiline placeholder="说明画板任务（可选）" :maxlength="80" @update:model-value="(v) => set('修改画板提示', (n) => { n.prompt = v.slice(0, 80); })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>底图素材</span></div>
        <SelectInput :model-value="props.node.backgroundAssetId" :options="imageOptions" @update:model-value="(v) => set('选择画板底图', (n) => { n.backgroundAssetId = String(v); }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>底图透明度（%）</span></div>
        <NumberInput :model-value="Math.round(props.node.backgroundOpacity * 100)" :min="0" :max="100" :step="5" suffix="%" @update:model-value="(v) => set('修改底图透明度', (n) => { n.backgroundOpacity = Math.max(0, Math.min(1, v / 100)); })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>完成标记写入变量</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改画板变量', (n) => { n.variableName = String(v); }, false)" />
        <div class="field-hint">点击「完成」后写入 1，并计入探索完成度与继续门禁（无自动判分）。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>完成按钮文案</span></div>
        <TextInput :model-value="props.node.doneText" placeholder="完成" :maxlength="12" @update:model-value="(v) => set('修改完成按钮文案', (n) => { n.doneText = v.slice(0, 12); })" />
      </div>
      <div class="toggle-row insp-row-space">
        <span>允许撤销</span>
        <ToggleInput :model-value="props.node.allowUndo" label="切换允许撤销" @update:model-value="(v) => set('切换画板撤销', (n) => { n.allowUndo = v; }, false)" />
      </div>
      <div class="toggle-row">
        <span>允许橡皮</span>
        <ToggleInput :model-value="props.node.allowEraser" label="切换允许橡皮" @update:model-value="(v) => set('切换画板橡皮', (n) => { n.allowEraser = v; }, false)" />
      </div>
      <div class="toggle-row">
        <span>允许回放</span>
        <ToggleInput :model-value="props.node.allowReplay" label="切换允许回放" @update:model-value="(v) => set('切换画板回放', (n) => { n.allowReplay = v; }, false)" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">画板外观</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>画布底色</span></div>
        <ColorInput :model-value="props.node.style.background" @update:model-value="(v) => set('修改画布底色', (n) => { n.style.background = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>画布边框色</span></div>
        <ColorInput :model-value="props.node.style.border" @update:model-value="(v) => set('修改画布边框色', (n) => { n.style.border = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>可选笔色（逗号分隔，最多 6 个 #RRGGBB）</span></div>
        <TextInput :model-value="props.node.style.brushColors.join(', ')" placeholder="#1d5c54, #c2452d, #b7791f" :maxlength="80" @update:model-value="setBrushColors" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>默认画笔色</span></div>
        <ColorInput :model-value="props.node.style.defaultBrush" @update:model-value="(v) => set('修改默认画笔色', (n) => { n.style.defaultBrush = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>笔刷直径</span></div>
        <NumberInput :model-value="props.node.style.brushSize" :min="2" :max="40" :step="1" suffix="px" @update:model-value="(v) => set('修改笔刷直径', (n) => { n.style.brushSize = Math.max(2, Math.min(40, Math.round(v))); })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>圆角</span></div>
        <NumberInput :model-value="props.node.style.radius" :min="0" :max="60" :step="1" suffix="px" @update:model-value="(v) => set('修改画板圆角', (n) => { n.style.radius = Math.max(0, Math.min(60, Math.round(v))); })" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  font-size: 12.5px;
  color: var(--text-2);
}
</style>
