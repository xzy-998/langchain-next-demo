<script setup lang="ts">
/**
 * 翻转卡片节点专属属性：正面与背面的标题/正文/配色，以及圆角、字号与提示文字。
 */
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import type { FlipCardNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: FlipCardNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: FlipCardNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'flipCard') fn(n);
  }, { coalesce });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">卡片尺寸与文字</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>圆角</span></div>
          <NumberInput :model-value="props.node.radius" :min="0" :max="200" :step="1" suffix="px" @update:model-value="(v) => set('修改卡片圆角', (n) => { n.radius = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>标题字号</span></div>
          <NumberInput :model-value="props.node.titleSize" :min="12" :max="80" :step="1" suffix="px" @update:model-value="(v) => set('修改标题字号', (n) => { n.titleSize = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>正文字号</span></div>
          <NumberInput :model-value="props.node.bodySize" :min="10" :max="48" :step="1" suffix="px" @update:model-value="(v) => set('修改正文字号', (n) => { n.bodySize = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>翻转提示文字</span></div>
        <TextInput :model-value="props.node.hint" placeholder="如 点击翻转" :maxlength="18" @update:model-value="(v) => set('修改翻转提示', (n) => { n.hint = v; })" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">正面</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>正面标题</span></div>
        <TextInput :model-value="props.node.front.title" placeholder="正面标题" :maxlength="24" @update:model-value="(v) => set('修改正面标题', (n) => { n.front.title = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>正面正文</span></div>
        <TextInput :model-value="props.node.front.body" multiline placeholder="正面说明文字" @update:model-value="(v) => set('修改正面正文', (n) => { n.front.body = v; })" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>背景色</span></div>
          <ColorInput :model-value="props.node.front.background" compact @update:model-value="(v) => set('修改正面背景', (n) => { n.front.background = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>文字色</span></div>
          <ColorInput :model-value="props.node.front.color" compact @update:model-value="(v) => set('修改正面文字', (n) => { n.front.color = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>强调色</span></div>
          <ColorInput :model-value="props.node.front.accent" compact @update:model-value="(v) => set('修改正面强调色', (n) => { n.front.accent = v; })" />
        </div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">背面</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>背面标题</span></div>
        <TextInput :model-value="props.node.back.title" placeholder="背面标题" :maxlength="24" @update:model-value="(v) => set('修改背面标题', (n) => { n.back.title = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>背面正文</span></div>
        <TextInput :model-value="props.node.back.body" multiline placeholder="背面说明文字" @update:model-value="(v) => set('修改背面正文', (n) => { n.back.body = v; })" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>背景色</span></div>
          <ColorInput :model-value="props.node.back.background" compact @update:model-value="(v) => set('修改背面背景', (n) => { n.back.background = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>文字色</span></div>
          <ColorInput :model-value="props.node.back.color" compact @update:model-value="(v) => set('修改背面文字', (n) => { n.back.color = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>强调色</span></div>
          <ColorInput :model-value="props.node.back.accent" compact @update:model-value="(v) => set('修改背面强调色', (n) => { n.back.accent = v; })" />
        </div>
      </div>
      <div class="field-hint">翻转卡片在演示中点击即可正反翻转，背面用于展示答案、解释或补充信息。</div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
