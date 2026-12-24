<script setup lang="ts">
/**
 * 拖拽排序节点专属属性：题目说明、排序项列表、正确顺序重置、排列方向、乱序与变量、
 * 反馈解析与外观样式。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { createId } from '@/shared/ids';
import type { SortableNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: SortableNode }>();
const store = useEditorStore();

/** 修改拖拽排序节点并记录历史 */
function set(label: string, fn: (n: SortableNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'sortable') fn(n);
  }, { coalesce });
}

/** 可写入排序结果的变量选项（允许留空） */
const variableOptions = computed(() => [
  { value: '', label: '不写入变量' },
  ...(store.project?.variables ?? []).map((variable) => ({ value: variable.name, label: variable.name })),
]);

/** 正确顺序当前状态说明 */
const orderHint = computed(() =>
  props.node.correctOrder.length === 0
    ? '当前未设置自定义正确顺序，作答时按列表自上而下的顺序判定。'
    : `当前已设置正确顺序，共 ${props.node.correctOrder.length} 项。`,
);

/** 修改排序项文字 */
function setItemText(index: number, text: string): void {
  set('修改排序项文字', (n) => {
    const item = n.items[index];
    if (item) item.text = text;
  });
}

/** 添加排序项：若已设置正确顺序，新项默认排在正确顺序末尾 */
function addItem(): void {
  set('添加排序项', (n) => {
    if (n.items.length >= 30) return;
    const id = createId('sort');
    n.items.push({ id, text: `排序项 ${n.items.length + 1}` });
    if (n.correctOrder.length > 0) n.correctOrder.push(id);
  }, false);
}

/** 删除排序项：至少保留 2 项，并从正确顺序中同步移除被删项 */
function removeItem(index: number): void {
  set('删除排序项', (n) => {
    if (n.items.length <= 2) return;
    const removed = n.items[index];
    if (!removed) return;
    n.items.splice(index, 1);
    if (n.correctOrder.length > 0) {
      n.correctOrder = n.correctOrder.filter((id) => id !== removed.id);
    }
  }, false);
}

/** 按当前列表顺序重置正确顺序 */
function resetCorrectOrder(): void {
  set('重置正确顺序', (n) => {
    n.correctOrder = n.items.map((item) => item.id);
  }, false);
}

const styleColors: {
  key:
    | 'promptColor'
    | 'itemBg'
    | 'itemBorder'
    | 'itemTextColor'
    | 'activeBg'
    | 'activeBorder'
    | 'correctColor'
    | 'wrongColor'
    | 'accent';
  label: string;
}[] = [
  { key: 'promptColor', label: '题目文字' },
  { key: 'itemBg', label: '排序项背景' },
  { key: 'itemBorder', label: '排序项边框' },
  { key: 'itemTextColor', label: '排序项文字' },
  { key: 'activeBg', label: '拖拽中背景' },
  { key: 'activeBorder', label: '拖拽中边框' },
  { key: 'correctColor', label: '正确提示色' },
  { key: 'wrongColor', label: '错误提示色' },
  { key: 'accent', label: '强调色' },
];

/** 修改拖拽排序外观颜色 */
function setStyleColor(key: (typeof styleColors)[number]['key'], value: string): void {
  set('修改拖拽排序配色', (n) => {
    n.style[key] = value;
  });
}

/** 修改拖拽排序字号与圆角数值 */
function setStyleNumber(key: 'fontSize' | 'radius', value: number): void {
  set('修改拖拽排序样式', (n) => {
    n.style[key] = value;
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">题目与交互</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>题目说明</span></div>
        <TextInput :model-value="props.node.prompt" multiline :maxlength="2000" placeholder="输入排序要求" @update:model-value="(v) => set('编辑排序题目', (n) => { n.prompt = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>排列方向</span></div>
        <SegInput
          :model-value="props.node.orientation"
          :options="[
            { value: 'vertical', label: '纵向' },
            { value: 'horizontal', label: '横向' },
          ]"
          @update:model-value="(v) => set('修改排列方向', (n) => { n.orientation = v as SortableNode['orientation']; }, false)"
        />
      </div>
      <div class="toggle-row insp-row-space">
        <span>作答时打乱顺序</span>
        <ToggleInput :model-value="props.node.shuffle" label="切换乱序" @update:model-value="(v) => set('切换乱序', (n) => { n.shuffle = v; }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>排序结果写入变量</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改结果变量', (n) => { n.variableName = String(v); }, false)" />
        <div class="field-hint">排序正确时写入 1，否则写入 0，便于后续页面用条件判断分支。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>排序项（{{ props.node.items.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.items.length >= 30" @click="addItem">+ 添加排序项</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(item, index) in props.node.items" :key="item.id" class="item-row">
        <span class="item-index">{{ index + 1 }}</span>
        <div class="item-text">
          <TextInput :model-value="item.text" placeholder="排序项文字" :maxlength="300" @update:model-value="(v) => setItemText(index, v)" />
        </div>
        <button
          type="button"
          class="item-remove"
          :disabled="props.node.items.length <= 2"
          title="删除该排序项"
          aria-label="删除排序项"
          @click="removeItem(index)"
        >
          ×
        </button>
      </div>
      <div class="order-box">
        <div class="field-hint">{{ orderHint }}</div>
        <button type="button" class="insp-add-btn" @click="resetCorrectOrder">按当前顺序作为正确顺序</button>
      </div>
      <div class="field-hint">最多 30 个排序项，至少保留 2 个；列表自上而下的顺序即正确顺序。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">反馈与解析</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>答对提示</span></div>
          <TextInput :model-value="props.node.correctText" placeholder="排序正确！" :maxlength="60" @update:model-value="(v) => set('修改答对提示', (n) => { n.correctText = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>答错提示</span></div>
          <TextInput :model-value="props.node.wrongText" placeholder="顺序还不对" :maxlength="60" @update:model-value="(v) => set('修改答错提示', (n) => { n.wrongText = v; })" />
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
.item-row {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}
.item-index {
  width: 18px;
  flex: none;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--faint);
}
.item-text {
  flex: 1;
  min-width: 0;
}
.item-remove {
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
.item-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.item-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.order-box {
  margin-top: 10px;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper-2);
}
.order-box .field-hint {
  margin-top: 0;
  margin-bottom: 8px;
}
.insp-add-btn {
  width: 100%;
  height: 30px;
  border: 1px dashed #b7c9c2;
  border-radius: 7px;
  background: transparent;
  color: var(--pine-3);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
}
.insp-add-btn:hover {
  background: var(--paper);
  border-color: var(--pine-3);
}
</style>
