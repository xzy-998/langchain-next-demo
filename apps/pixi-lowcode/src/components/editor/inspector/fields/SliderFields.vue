<script setup lang="ts">
/**
 * 滑块节点专属属性：标签、范围与步长、当前值、单位小数、目标区间挑战、变量联动与外观颜色。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import type { SliderNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: SliderNode }>();
const store = useEditorStore();

/** 修改滑块节点并记录历史 */
function set(label: string, fn: (n: SliderNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'slider') fn(n);
  }, { coalesce });
}

/** 可写入滑块结果的变量选项（允许留空） */
const variableOptions = computed(() => [
  { value: '', label: '不写入变量' },
  ...(store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })),
]);

/** 把当前值钳制到最小/最大范围内 */
function clampValue(node: SliderNode): void {
  node.value = Math.max(node.min, Math.min(node.max, node.value));
}

/** 修改最小值：若大于等于最大值则自动抬高最大值，并重新钳制当前值 */
function setMin(value: number): void {
  set('修改滑块最小值', (n) => {
    n.min = value;
    if (n.min >= n.max) n.max = n.min + 1;
    clampValue(n);
  });
}

/** 修改最大值：若小于等于最小值则自动降低最小值，并重新钳制当前值 */
function setMax(value: number): void {
  set('修改滑块最大值', (n) => {
    n.max = value;
    if (n.max <= n.min) n.min = n.max - 1;
    clampValue(n);
  });
}

/** 修改步长：保证大于 0，非法值回退为 1 */
function setStep(value: number): void {
  set('修改滑块步长', (n) => {
    n.step = value > 0 ? value : 1;
  });
}

/** 修改当前值并按范围钳制 */
function setValue(value: number): void {
  set('修改滑块当前值', (n) => {
    n.value = Math.max(n.min, Math.min(n.max, value));
  });
}

/** 目标区间是否启用（下限与上限同时存在且上限大于下限） */
const targetEnabled = computed(
  () =>
    typeof props.node.targetMin === 'number' &&
    typeof props.node.targetMax === 'number' &&
    props.node.targetMax > props.node.targetMin,
);

/** 切换目标区间挑战：开启时默认在滑块范围中段取约 25% 宽区间，关闭时移除三项字段 */
function setTargetEnabled(on: boolean): void {
  set('切换滑块目标区间', (n) => {
    if (on) {
      const span = n.max - n.min;
      const low = Math.round((n.min + span * 0.35) * 100) / 100;
      const high = Math.round((n.min + span * 0.6) * 100) / 100;
      n.targetMin = low;
      n.targetMax = high > low ? high : Math.min(n.max, low + 1);
      n.targetLabel = n.targetLabel || '目标区间';
    } else {
      delete n.targetMin;
      delete n.targetMax;
      delete n.targetLabel;
    }
  }, false);
}

/** 修改目标区间下限（不高于上限） */
function setTargetMin(value: number): void {
  set('修改目标区间下限', (n) => {
    const high = typeof n.targetMax === 'number' ? n.targetMax : n.max;
    n.targetMin = Math.max(n.min, Math.min(value, high));
  });
}

/** 修改目标区间上限（不低于下限） */
function setTargetMax(value: number): void {
  set('修改目标区间上限', (n) => {
    const low = typeof n.targetMin === 'number' ? n.targetMin : n.min;
    n.targetMax = Math.min(n.max, Math.max(value, low));
  });
}

/** 修改小数位数并限制在 0~4 之间 */
function setDecimals(value: number): void {
  set('修改小数位数', (n) => {
    n.decimals = Math.max(0, Math.min(4, Math.round(value)));
  });
}

type SliderColorKey = 'trackColor' | 'fillColor' | 'thumbColor' | 'textColor';

const styleColors: { key: SliderColorKey; label: string }[] = [
  { key: 'trackColor', label: '轨道背景色' },
  { key: 'fillColor', label: '已填充轨道色' },
  { key: 'thumbColor', label: '滑块圆点颜色' },
  { key: 'textColor', label: '文字颜色' },
];

/** 修改滑块外观颜色 */
function setColor(key: SliderColorKey, value: string): void {
  set('修改滑块配色', (n) => {
    n[key] = value;
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">滑块设置</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>标签文字</span></div>
        <TextInput :model-value="props.node.label" placeholder="显示在滑块上方的说明" :maxlength="60" @update:model-value="(v) => set('修改滑块标签', (n) => { n.label = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>当前值</span></div>
        <NumberInput
          :model-value="props.node.value"
          :min="props.node.min"
          :max="props.node.max"
          :step="props.node.step > 0 ? props.node.step : 1"
          :precision="4"
          @update:model-value="setValue"
        />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>最小值</span></div>
          <NumberInput :model-value="props.node.min" :step="1" :precision="4" @update:model-value="setMin" />
        </div>
        <div class="field">
          <div class="field-label"><span>最大值</span></div>
          <NumberInput :model-value="props.node.max" :step="1" :precision="4" @update:model-value="setMax" />
        </div>
        <div class="field">
          <div class="field-label"><span>步长</span></div>
          <NumberInput :model-value="props.node.step" :step="0.1" :precision="4" @update:model-value="setStep" />
        </div>
        <div class="field">
          <div class="field-label"><span>小数位数</span></div>
          <NumberInput :model-value="props.node.decimals" :min="0" :max="4" :step="1" @update:model-value="setDecimals" />
        </div>
        <div class="field">
          <div class="field-label"><span>单位</span></div>
          <TextInput :model-value="props.node.unit" placeholder="如 分、%" :maxlength="10" @update:model-value="(v) => set('修改滑块单位', (n) => { n.unit = v; })" />
        </div>
      </div>
      <div class="toggle-row insp-row-space">
        <span>显示当前数值</span>
        <ToggleInput :model-value="props.node.showValue" label="显示当前数值" @update:model-value="(v) => set('切换数值显示', (n) => { n.showValue = v; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>数值写入变量</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改结果变量', (n) => { n.variableName = String(v); }, false)" />
      </div>
      <div class="toggle-row insp-row-space">
        <span>从变量同步初始值</span>
        <ToggleInput :model-value="props.node.syncFromVariable" label="从变量同步初始值" @update:model-value="(v) => set('切换变量同步', (n) => { n.syncFromVariable = v; }, false)" />
      </div>
      <div class="field-hint">开启后，页面进入时若变量已有值，会用该值初始化滑块位置。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">目标区间挑战（可选）</div>
    <div class="insp-section-body">
      <div class="toggle-row">
        <span>启用目标区间</span>
        <ToggleInput :model-value="targetEnabled" label="切换目标区间" @update:model-value="setTargetEnabled" />
      </div>
      <template v-if="targetEnabled">
        <div class="field-grid insp-row-space">
          <div class="field">
            <div class="field-label"><span>下限</span></div>
            <NumberInput :model-value="props.node.targetMin ?? props.node.min" :min="props.node.min" :max="props.node.max" :step="props.node.step > 0 ? props.node.step : 1" :precision="4" @update:model-value="setTargetMin" />
          </div>
          <div class="field">
            <div class="field-label"><span>上限</span></div>
            <NumberInput :model-value="props.node.targetMax ?? props.node.max" :min="props.node.min" :max="props.node.max" :step="props.node.step > 0 ? props.node.step : 1" :precision="4" @update:model-value="setTargetMax" />
          </div>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>区间名称</span></div>
          <TextInput :model-value="props.node.targetLabel ?? '目标区间'" placeholder="目标区间" :maxlength="30" @update:model-value="(v) => set('修改目标区间名称', (n) => { n.targetLabel = v; })" />
        </div>
      </template>
      <div class="field-hint">启用后在滑轨上标出目标带并实时显示「已命中」，可配合变量分支或动态文本做调参挑战。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观样式</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>文字字号</span></div>
        <NumberInput :model-value="props.node.fontSize" :min="8" :max="160" :step="1" suffix="px" @update:model-value="(v) => set('修改滑块字号', (n) => { n.fontSize = v; })" />
      </div>
      <div v-for="row in styleColors" :key="row.key" class="field insp-row-space">
        <div class="field-label"><span>{{ row.label }}</span></div>
        <ColorInput :model-value="props.node[row.key] as string" @update:model-value="(v) => setColor(row.key, v)" />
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
