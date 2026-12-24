<script setup lang="ts">
/**
 * 步骤条节点专属属性：方向、当前步骤、可点击开关、结果变量、步骤列表与外观样式。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createId } from '@/shared/ids';
import type { StepperNode, StepperStep } from '@/shared/types';
import IconPickerField from '../IconPickerField.vue';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: StepperNode }>();
const store = useEditorStore();

/** 修改步骤条节点并记录历史 */
function set(label: string, fn: (n: StepperNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'stepper') fn(n);
  }, { coalesce });
}

/** 可写入步骤结果的变量选项（允许留空） */
const variableOptions = computed(() => [
  { value: '', label: '不写入变量' },
  ...(store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })),
]);

/** 当前步骤下拉选项，按步骤标题生成 */
const activeOptions = computed(() =>
  props.node.steps.map((step, index) => ({ value: index, label: `${index + 1}. ${step.title || `步骤 ${index + 1}`}` })),
);

/** 当前步骤索引（展示时钳制在有效范围内） */
const activeIndexDisplay = computed(() => {
  if (props.node.steps.length === 0) return 0;
  return Math.max(0, Math.min(props.node.steps.length - 1, props.node.activeIndex));
});

/** 修改当前步骤，并钳制在步骤数量范围内 */
function setActiveIndex(value: string | number): void {
  set('修改当前步骤', (n) => {
    const max = Math.max(0, n.steps.length - 1);
    n.activeIndex = Math.max(0, Math.min(max, Number(value) || 0));
  }, false);
}

/** 修改指定步骤的局部字段 */
function patchStep(index: number, patch: Partial<StepperStep>, label: string, coalesce = true): void {
  set(label, (n) => {
    const step = n.steps[index];
    if (step) Object.assign(step, patch);
  }, coalesce);
}

/** 在步骤列表末尾追加一个默认步骤 */
function addStep(): void {
  set('添加步骤', (n) => {
    if (n.steps.length >= 20) return;
    n.steps.push({
      id: createId('step'),
      title: `步骤 ${n.steps.length + 1}`,
      desc: '',
      icon: 'target',
    });
  }, false);
}

/** 删除指定步骤并重新钳制当前步骤索引 */
function removeStep(index: number): void {
  set('删除步骤', (n) => {
    if (n.steps.length <= 1) return;
    n.steps.splice(index, 1);
    n.activeIndex = Math.max(0, Math.min(n.steps.length - 1, n.activeIndex));
  }, false);
}

const styleColors: { key: keyof StepperNode['style']; label: string }[] = [
  { key: 'accent', label: '强调色' },
  { key: 'doneColor', label: '已完成颜色' },
  { key: 'lineColor', label: '连接线颜色' },
  { key: 'titleColor', label: '步骤标题颜色' },
  { key: 'descColor', label: '步骤说明颜色' },
  { key: 'cardBg', label: '卡片背景' },
  { key: 'borderColor', label: '卡片边框' },
];

/** 修改步骤条外观颜色 */
function setStyleColor(key: keyof StepperNode['style'], value: string): void {
  set('修改步骤条配色', (n) => {
    (n.style[key] as string) = value;
  });
}

/** 修改步骤条字号与圆角数值 */
function setStyleNumber(key: 'titleSize' | 'descSize' | 'radius', value: number): void {
  set('修改步骤条样式', (n) => {
    n.style[key] = value;
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">步骤条设置</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>排列方向</span></div>
        <SegInput
          :model-value="props.node.orientation"
          :options="[
            { value: 'horizontal', label: '横向' },
            { value: 'vertical', label: '纵向' },
          ]"
          @update:model-value="(v) => set('修改步骤条方向', (n) => { n.orientation = v as StepperNode['orientation']; }, false)"
        />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>当前步骤</span></div>
        <SelectInput :model-value="activeIndexDisplay" :options="activeOptions" @update:model-value="setActiveIndex" />
        <div class="field-hint">当前步骤之前的内容显示为已完成状态。</div>
      </div>
      <div class="toggle-row insp-row-space">
        <span>允许点击切换步骤</span>
        <ToggleInput :model-value="props.node.clickable" label="切换步骤可点击" @update:model-value="(v) => set('切换步骤可点击', (n) => { n.clickable = v; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>当前步骤写入变量</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改结果变量', (n) => { n.variableName = String(v); }, false)" />
        <div class="field-hint">切换步骤时把步骤序号写入该变量，便于后续页面做条件判断。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>步骤列表（{{ props.node.steps.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.steps.length >= 20" @click="addStep">+ 添加步骤</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(step, index) in props.node.steps" :key="step.id" class="step-card">
        <div class="step-card-head">
          <strong>步骤 {{ index + 1 }}</strong>
          <button
            type="button"
            class="step-remove"
            :disabled="props.node.steps.length <= 1"
            title="删除该步骤"
            aria-label="删除步骤"
            @click="removeStep(index)"
          >
            ×
          </button>
        </div>
        <div class="field">
          <div class="field-label"><span>步骤标题</span></div>
          <TextInput :model-value="step.title" placeholder="步骤标题" :maxlength="60" @update:model-value="(v) => patchStep(index, { title: v }, '修改步骤标题')" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>步骤说明</span></div>
          <TextInput :model-value="step.desc" placeholder="补充说明文字，可留空" :maxlength="200" @update:model-value="(v) => patchStep(index, { desc: v }, '修改步骤说明')" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>步骤图标</span></div>
          <IconPickerField :model-value="step.icon" allow-empty placeholder="不使用图标" @update:model-value="(v) => patchStep(index, { icon: v }, '修改步骤图标', false)" />
        </div>
      </div>
      <div class="field-hint">最多 20 个步骤，至少保留 1 个步骤；图标可留空。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观样式</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>标题字号</span></div>
          <NumberInput :model-value="props.node.style.titleSize" :min="8" :max="120" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('titleSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>说明字号</span></div>
          <NumberInput :model-value="props.node.style.descSize" :min="8" :max="80" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('descSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>卡片圆角</span></div>
          <NumberInput :model-value="props.node.style.radius" :min="0" :max="200" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('radius', v)" />
        </div>
      </div>
      <div v-for="row in styleColors" :key="row.key" class="field insp-row-space">
        <div class="field-label"><span>{{ row.label }}</span></div>
        <ColorInput :model-value="props.node.style[row.key] as string" @update:model-value="(v) => setStyleColor(row.key, v)" />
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
.step-card {
  padding: 9px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.step-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.step-card-head strong {
  font-size: 12px;
  color: var(--text-2);
}
.step-remove {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--faint);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.step-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.step-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
