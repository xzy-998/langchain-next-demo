<script setup lang="ts">
/**
 * 计时器节点专属属性：倒计时/秒表模式、时长、自动开始、控制按钮、结束文字与配色。
 */
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { TimerNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: TimerNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: TimerNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'timer') fn(n);
  }, { coalesce });
}

function setStyleColor(key: 'color' | 'bg' | 'borderColor' | 'accent', value: string): void {
  set('修改计时器配色', (n) => {
    n.style[key] = value;
  });
}

function setStyleNumber(key: 'fontSize' | 'radius', value: number): void {
  set('修改计时器样式', (n) => {
    n.style[key] = value;
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">计时器</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>模式</span></div>
        <SegInput
          :model-value="props.node.mode"
          :options="[
            { value: 'countdown', label: '倒计时' },
            { value: 'stopwatch', label: '秒表' },
          ]"
          @update:model-value="(v) => set('切换计时器模式', (n) => { n.mode = v as TimerNode['mode']; }, false)"
        />
      </div>
      <div v-if="props.node.mode === 'countdown'" class="field insp-row-space">
        <div class="field-label"><span>倒计时时长</span></div>
        <NumberInput :model-value="props.node.duration" :min="1" :max="7200" :step="1" suffix="秒" @update:model-value="(v) => set('修改计时时长', (n) => { n.duration = Math.max(1, Math.round(v)); })" />
        <div class="field-hint">倒计时归零后显示结束文字并高亮提示；秒表则从 0 开始累计计时。</div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label">
          <span>进入页面自动开始</span>
          <ToggleInput :model-value="props.node.autoStart" label="切换自动开始" @update:model-value="(v) => set('切换自动开始', (n) => { n.autoStart = v; }, false)" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label">
          <span>显示控制按钮</span>
          <ToggleInput :model-value="props.node.showControls" label="切换控制按钮" @update:model-value="(v) => set('切换控制按钮', (n) => { n.showControls = v; }, false)" />
        </div>
        <div class="field-hint">关闭控制按钮后，演示时点击计时器面板本身即可开始/暂停。</div>
      </div>
      <div v-if="props.node.mode === 'countdown'" class="field insp-row-space">
        <div class="field-label"><span>结束文字</span></div>
        <TextInput :model-value="props.node.finishedText" placeholder="如 时间到！" :maxlength="20" @update:model-value="(v) => set('修改结束文字', (n) => { n.finishedText = v; })" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观样式</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>数字颜色</span></div>
        <ColorInput :model-value="props.node.style.color" @update:model-value="(v) => setStyleColor('color', v)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>面板背景</span></div>
        <ColorInput :model-value="props.node.style.bg" @update:model-value="(v) => setStyleColor('bg', v)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>边框颜色</span></div>
        <ColorInput :model-value="props.node.style.borderColor" @update:model-value="(v) => setStyleColor('borderColor', v)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>强调色（按钮与进度）</span></div>
        <ColorInput :model-value="props.node.style.accent" @update:model-value="(v) => setStyleColor('accent', v)" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>数字字号</span></div>
          <NumberInput :model-value="props.node.style.fontSize" :min="18" :max="140" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('fontSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>圆角</span></div>
          <NumberInput :model-value="props.node.style.radius" :min="0" :max="80" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('radius', v)" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
</style>
