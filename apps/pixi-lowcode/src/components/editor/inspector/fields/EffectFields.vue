<script setup lang="ts">
/**
 * 粒子特效节点专属属性：特效类型、粒子颜色、数量、速度、大小、循环与自动播放。
 */
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { EffectKind, EffectNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: EffectNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: EffectNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'effect') fn(n);
  }, { coalesce });
}

const kindOptions: { value: EffectKind; label: string }[] = [
  { value: 'confetti', label: '礼花纸屑' },
  { value: 'sparkles', label: '星光闪烁' },
  { value: 'snow', label: '飘雪' },
  { value: 'bubbles', label: '上升气泡' },
  { value: 'fireflies', label: '萤火虫' },
];

const kindHint: Record<EffectKind, string> = {
  confetti: '从顶部喷发后飘落，适合庆祝与高潮时刻。',
  sparkles: '在区域内随机闪烁的星点，适合点缀标题与按钮。',
  snow: '缓缓飘落的雪花，适合冬季主题或静谧氛围。',
  bubbles: '不断上升的半透明气泡，适合清新、轻松的场景。',
  fireflies: '游走的暖色光点，适合夜景与抒情段落。',
};

function setColor(index: number, color: string): void {
  set('修改粒子颜色', (n) => {
    n.colors[index] = color;
  });
}

function addColor(): void {
  set('添加粒子颜色', (n) => {
    if (n.colors.length >= 8) return;
    n.colors.push('#FFFFFF');
  }, false);
}

function removeColor(index: number): void {
  set('删除粒子颜色', (n) => {
    if (n.colors.length <= 1) return;
    n.colors.splice(index, 1);
  }, false);
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">粒子特效</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>特效类型</span></div>
        <SelectInput :model-value="props.node.kind" :options="kindOptions" @update:model-value="(v) => set('修改特效类型', (n) => { n.kind = v as EffectKind; }, false)" />
        <div class="field-hint">{{ kindHint[props.node.kind] }}</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>特效区域（宽 × 高）</span><em>{{ props.node.width }} × {{ props.node.height }}</em></div>
        <div class="field-hint">粒子在该节点范围内发射与飘落；调整节点的位置和尺寸即可改变特效覆盖区域，建议比画面主体略大。</div>
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>粒子数量</span></div>
          <NumberInput :model-value="props.node.count" :min="5" :max="400" :step="5" @update:model-value="(v) => set('修改粒子数量', (n) => { n.count = Math.round(v); })" />
        </div>
        <div class="field">
          <div class="field-label"><span>速度倍率</span></div>
          <NumberInput :model-value="props.node.speed" :min="0.2" :max="3" :step="0.1" :precision="2" suffix="×" @update:model-value="(v) => set('修改粒子速度', (n) => { n.speed = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>大小倍率</span></div>
          <NumberInput :model-value="props.node.size" :min="0.3" :max="3" :step="0.1" :precision="2" suffix="×" @update:model-value="(v) => set('修改粒子大小', (n) => { n.size = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label">
          <span>循环持续发射</span>
          <ToggleInput :model-value="props.node.loop" label="切换循环发射" @update:model-value="(v) => set('切换循环发射', (n) => { n.loop = v; }, false)" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label">
          <span>进入页面自动播放</span>
          <ToggleInput :model-value="props.node.autoPlay" label="切换自动播放" @update:model-value="(v) => set('切换自动播放', (n) => { n.autoPlay = v; }, false)" />
        </div>
        <div class="field-hint">关闭后可在交互动作中使用「显示节点」或「播放动画」重新触发粒子喷发。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>粒子颜色（{{ props.node.colors.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.colors.length >= 8" @click="addColor">+ 添加颜色</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(color, index) in props.node.colors" :key="index" class="color-row">
        <div class="color-row-main">
          <ColorInput :model-value="color" @update:model-value="(v) => setColor(index, v)" />
        </div>
        <button type="button" class="color-remove" :disabled="props.node.colors.length <= 1" title="删除颜色" aria-label="删除颜色" @click="removeColor(index)">×</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.color-row {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}
.color-row-main {
  flex: 1;
  min-width: 0;
}
.color-remove {
  width: 22px;
  height: 22px;
  flex: none;
  margin-left: 4px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--faint);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.color-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.color-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
