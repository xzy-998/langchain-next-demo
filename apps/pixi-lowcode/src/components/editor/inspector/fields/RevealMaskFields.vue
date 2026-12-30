<script setup lang="ts">
/**
 * 节点级蒙层刮擦（revealMask）属性区：适用于任意节点类型。
 * 启用后播放时在节点上覆盖可刮擦蒙层，刮开比例达到阈值自动揭开并写入项目变量。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { RevealMaskConfig, SceneNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: SceneNode }>();
const store = useEditorStore();

/** 当前节点的蒙层配置（可能未启用） */
const mask = computed<RevealMaskConfig | undefined>(() => props.node.revealMask);

/** 修改蒙层配置：首次启用时补齐默认值，关闭时删除字段保持旧项目干净 */
function setMask(label: string, fn: (mask: RevealMaskConfig) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (node) => {
    if (!node.revealMask) return;
    fn(node.revealMask);
  }, { coalesce });
}

/** 开启或关闭蒙层刮擦 */
function toggleMask(enabled: boolean): void {
  store.updateNode(props.node.id, enabled ? '开启蒙层刮擦' : '关闭蒙层刮擦', (node) => {
    if (enabled) {
      node.revealMask = { enabled: true, color: '#334155', brushSize: 72, threshold: 0.85, label: '刮开查看' };
    } else {
      delete node.revealMask;
    }
  }, { coalesce: false });
}
</script>

<template>
  <section class="insp-section reveal-mask-fields">
    <div class="insp-section-title">
      <span>蒙层刮擦</span>
      <ToggleInput :model-value="!!mask" label="启用蒙层刮擦" @update:model-value="toggleMask" />
    </div>
    <div v-if="mask" class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>蒙层底色</span></div>
        <ColorInput :model-value="mask.color ?? '#334155'" @update:model-value="(v) => setMask('修改蒙层底色', (m) => { m.color = v; })" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>笔刷直径</span></div>
          <NumberInput :model-value="mask.brushSize ?? 72" :min="40" :max="120" :step="4" suffix="px" @update:model-value="(v) => setMask('修改蒙层笔刷直径', (m) => { m.brushSize = Math.max(40, Math.min(120, Math.round(v))); })" />
        </div>
        <div class="field">
          <div class="field-label"><span>揭开阈值（%）</span></div>
          <NumberInput :model-value="Math.round((mask.threshold ?? 0.85) * 100)" :min="50" :max="95" :step="5" suffix="%" @update:model-value="(v) => setMask('修改蒙层阈值', (m) => { m.threshold = Math.max(0.5, Math.min(0.95, v / 100)); })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>蒙层提示文案</span></div>
        <TextInput :model-value="mask.label ?? ''" placeholder="刮开查看" :maxlength="16" @update:model-value="(v) => setMask('修改蒙层提示', (m) => { const text = v.slice(0, 16); if (text) m.label = text; else delete m.label; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>揭开后写入变量（留空默认 reveal_节点ID）</span></div>
        <TextInput :model-value="mask.variableName ?? ''" placeholder="留空使用 reveal_节点 ID" :maxlength="40" @update:model-value="(v) => setMask('修改蒙层变量', (m) => { const text = v.trim(); if (text) m.variableName = text; else delete m.variableName; })" />
      </div>
      <div class="field-hint">刮开达到阈值会自动完全揭开并写入变量 1；按 Enter 可逐块擦除替代鼠标刮擦；减少动效模式下直接整块揭示。</div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
