<script setup lang="ts">
/**
 * 连线配对节点专属属性：题目与左右列标题、配对项列表、乱序与配对模式、
 * 变量、反馈解析与外观样式。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createId } from '@/shared/ids';
import type { MatchPair, MatchingNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: MatchingNode }>();
const store = useEditorStore();

/** 修改连线配对节点并记录历史 */
function set(label: string, fn: (n: MatchingNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'matching') fn(n);
  }, { coalesce });
}

/** 可写入配对结果的变量选项（允许留空） */
const variableOptions = computed(() => [
  { value: '', label: '不写入变量' },
  ...(store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })),
]);

/** 修改指定配对项的局部字段 */
function patchPair(index: number, patch: Partial<MatchPair>, label: string): void {
  set(label, (n) => {
    const pair = n.pairs[index];
    if (pair) Object.assign(pair, patch);
  });
}

/** 添加配对项，左侧与右侧文字留空待填写 */
function addPair(): void {
  set('添加配对项', (n) => {
    if (n.pairs.length >= 30) return;
    n.pairs.push({ id: createId('pair'), left: '', right: '' });
  }, false);
}

/** 删除配对项，至少保留 2 项 */
function removePair(index: number): void {
  set('删除配对项', (n) => {
    if (n.pairs.length <= 2) return;
    n.pairs.splice(index, 1);
  }, false);
}

const styleColors: {
  key: 'promptColor' | 'textColor' | 'cardBg' | 'cardBorder' | 'activeColor' | 'correctColor' | 'wrongColor' | 'accent';
  label: string;
}[] = [
  { key: 'promptColor', label: '题目文字' },
  { key: 'textColor', label: '配对项文字' },
  { key: 'cardBg', label: '卡片背景' },
  { key: 'cardBorder', label: '卡片边框' },
  { key: 'activeColor', label: '选中高亮色' },
  { key: 'correctColor', label: '正确提示色' },
  { key: 'wrongColor', label: '错误提示色' },
  { key: 'accent', label: '连线强调色' },
];

/** 修改连线配对外观颜色 */
function setStyleColor(key: (typeof styleColors)[number]['key'], value: string): void {
  set('修改连线配对配色', (n) => {
    n.style[key] = value;
  });
}

/** 修改连线配对字号与圆角数值 */
function setStyleNumber(key: 'fontSize' | 'radius', value: number): void {
  set('修改连线配对样式', (n) => {
    n.style[key] = value;
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">题目内容</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>题目说明</span></div>
        <TextInput :model-value="props.node.prompt" multiline :maxlength="2000" placeholder="输入配对要求" @update:model-value="(v) => set('编辑配对题目', (n) => { n.prompt = v; })" />
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>左列标题</span></div>
          <TextInput :model-value="props.node.leftTitle" placeholder="如 概念" :maxlength="20" @update:model-value="(v) => set('修改左列标题', (n) => { n.leftTitle = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>右列标题</span></div>
          <TextInput :model-value="props.node.rightTitle" placeholder="如 说明" :maxlength="20" @update:model-value="(v) => set('修改右列标题', (n) => { n.rightTitle = v; })" />
        </div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>配对项（{{ props.node.pairs.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.pairs.length >= 30" @click="addPair">+ 添加配对</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(pair, index) in props.node.pairs" :key="pair.id" class="pair-card">
        <div class="pair-card-head">
          <strong>配对 {{ index + 1 }}</strong>
          <button
            type="button"
            class="pair-remove"
            :disabled="props.node.pairs.length <= 2"
            title="删除该配对项"
            aria-label="删除配对项"
            @click="removePair(index)"
          >
            ×
          </button>
        </div>
        <div class="field">
          <div class="field-label"><span>左侧内容</span></div>
          <TextInput :model-value="pair.left" placeholder="左侧条目文字" :maxlength="300" @update:model-value="(v) => patchPair(index, { left: v }, '修改左侧内容')" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>右侧内容</span></div>
          <TextInput :model-value="pair.right" placeholder="与左侧对应的正确条目" :maxlength="300" @update:model-value="(v) => patchPair(index, { right: v }, '修改右侧内容')" />
        </div>
      </div>
      <div class="field-hint">最多 30 组配对，至少保留 2 组；左右同序号的两项为一组正确答案。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">交互与变量</div>
    <div class="insp-section-body">
      <div class="toggle-row">
        <span>打乱右列顺序</span>
        <ToggleInput :model-value="props.node.shuffleRight" label="打乱右列顺序" @update:model-value="(v) => set('切换右列乱序', (n) => { n.shuffleRight = v; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>配对方式</span></div>
        <SegInput
          :model-value="props.node.mode"
          :options="[
            { value: 'click', label: '点击配对' },
            { value: 'drag', label: '拖拽连线' },
          ]"
          @update:model-value="(v) => set('修改配对方式', (n) => { n.mode = v as MatchingNode['mode']; }, false)"
        />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>配对结果写入变量</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改结果变量', (n) => { n.variableName = String(v); }, false)" />
        <div class="field-hint">全部配对正确时写入 1，否则写入 0，便于后续页面用条件判断分支。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">反馈与解析</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>答对提示</span></div>
          <TextInput :model-value="props.node.correctText" placeholder="配对全部正确！" :maxlength="60" @update:model-value="(v) => set('修改答对提示', (n) => { n.correctText = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>答错提示</span></div>
          <TextInput :model-value="props.node.wrongText" placeholder="再检查一下" :maxlength="60" @update:model-value="(v) => set('修改答错提示', (n) => { n.wrongText = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>答案解析</span></div>
        <TextInput :model-value="props.node.explanation" multiline :maxlength="2000" placeholder="答题后展示的解析说明" @update:model-value="(v) => set('修改答案解析', (n) => { n.explanation = v; })" />
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观样式</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>文字字号</span></div>
          <NumberInput :model-value="props.node.style.fontSize" :min="8" :max="120" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('fontSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>圆角</span></div>
          <NumberInput :model-value="props.node.style.radius" :min="0" :max="200" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('radius', v)" />
        </div>
      </div>
      <div v-for="row in styleColors" :key="row.key" class="field insp-row-space">
        <div class="field-label"><span>{{ row.label }}</span></div>
        <ColorInput :model-value="props.node.style[row.key]" @update:model-value="(v) => setStyleColor(row.key, v)" />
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
.pair-card {
  padding: 9px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.pair-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.pair-card-head strong {
  font-size: 12px;
  color: var(--text-2);
}
.pair-remove {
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
.pair-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.pair-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
