<script setup lang="ts">
/**
 * 标签页节点专属属性：标签项列表（标签名、标题、正文、图标）、初始选中项、布局与配色样式。
 */
import { computed } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import { createId } from '@/shared/ids';
import type { TabItem, TabsNode } from '@/shared/types';
import IconPickerField from '../IconPickerField.vue';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: TabsNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: TabsNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'tabs') fn(n);
  }, { coalesce });
}

/** 编辑器初始选中项的可选范围 */
const activeOptions = computed(() =>
  props.node.items.map((item, index) => ({ value: index, label: `${index + 1}. ${item.label || `标签 ${index + 1}`}` })),
);

function patchItem(index: number, patch: Partial<TabItem>, label: string, coalesce = true): void {
  set(label, (n) => {
    const item = n.items[index];
    if (item) Object.assign(item, patch);
  }, coalesce);
}

function moveItem(index: number, direction: -1 | 1): void {
  set('调整标签顺序', (n) => {
    const target = index + direction;
    if (target < 0 || target >= n.items.length) return;
    const [moved] = n.items.splice(index, 1);
    n.items.splice(target, 0, moved);
    n.activeIndex = Math.max(0, Math.min(n.items.length - 1, n.activeIndex));
  }, false);
}

function addItem(): void {
  set('添加标签', (n) => {
    if (n.items.length >= 5) return;
    n.items.push({
      id: createId('tab'),
      label: `标签 ${n.items.length + 1}`,
      title: '新标签页标题',
      body: '在这里填写当前标签页的说明正文。',
      icon: 'sparkles',
    });
  }, false);
}

function removeItem(index: number): void {
  set('删除标签', (n) => {
    if (n.items.length <= 2) return;
    n.items.splice(index, 1);
    n.activeIndex = Math.max(0, Math.min(n.items.length - 1, n.activeIndex));
  }, false);
}

const styleColors: { key: keyof TabsNode['style']; label: string }[] = [
  { key: 'accent', label: '强调色' },
  { key: 'cardBg', label: '卡片背景' },
  { key: 'cardBorder', label: '卡片边框' },
  { key: 'tabBg', label: '标签栏背景' },
  { key: 'activeTabColor', label: '选中标签色' },
  { key: 'tabColor', label: '未选标签文字' },
  { key: 'titleColor', label: '标题文字' },
  { key: 'bodyColor', label: '正文文字' },
];

function setStyleColor(key: keyof TabsNode['style'], value: string): void {
  set('修改标签页配色', (n) => {
    (n.style[key] as string) = value;
  });
}

function setStyleNumber(key: 'tabRadius' | 'cardRadius' | 'fontSize' | 'titleSize' | 'tabSize', value: number): void {
  set('修改标签页样式', (n) => {
    n.style[key] = value;
  });
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">
      <span>标签项（{{ props.node.items.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.items.length >= 5" @click="addItem">+ 添加标签</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(item, index) in props.node.items" :key="item.id" class="tab-item-card">
        <div class="tab-item-head">
          <strong>标签 {{ index + 1 }}</strong>
          <span class="tab-item-ops">
            <button type="button" :disabled="index === 0" title="上移" aria-label="上移标签" @click="moveItem(index, -1)">
              <UiIcon name="arrowUp" :size="13" />
            </button>
            <button type="button" :disabled="index === props.node.items.length - 1" title="下移" aria-label="下移标签" @click="moveItem(index, 1)">
              <UiIcon name="arrowDown" :size="13" />
            </button>
            <button type="button" class="is-danger" :disabled="props.node.items.length <= 2" title="删除标签" aria-label="删除标签" @click="removeItem(index)">
              <UiIcon name="trash" :size="13" />
            </button>
          </span>
        </div>
        <div class="field">
          <div class="field-label"><span>标签文字</span></div>
          <TextInput :model-value="item.label" placeholder="显示在标签按钮上的文字" :maxlength="12" @update:model-value="(v) => patchItem(index, { label: v }, '修改标签文字')" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>内容标题</span></div>
          <TextInput :model-value="item.title" placeholder="内容区标题" :maxlength="30" @update:model-value="(v) => patchItem(index, { title: v }, '修改标签标题')" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>内容正文</span></div>
          <TextInput :model-value="item.body" multiline placeholder="当前标签页的说明正文" @update:model-value="(v) => patchItem(index, { body: v }, '修改标签正文')" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>图标</span></div>
          <IconPickerField :model-value="item.icon" allow-empty placeholder="不使用图标" @update:model-value="(v) => patchItem(index, { icon: v }, '修改标签图标', false)" />
        </div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">布局</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>标签栏位置</span></div>
        <SegInput
          :model-value="props.node.layout"
          :options="[
            { value: 'top', label: '顶部' },
            { value: 'left', label: '左侧' },
          ]"
          @update:model-value="(v) => set('修改标签布局', (n) => { n.layout = v as TabsNode['layout']; }, false)"
        />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>初始选中标签</span></div>
        <SelectInput :model-value="Math.min(props.node.activeIndex, props.node.items.length - 1)" :options="activeOptions" @update:model-value="(v: string | number) => set('修改初始选中标签', (n) => { n.activeIndex = Number(v); })" />
        <div class="field-hint">在预览与导出播放时，页面进入后默认展示该标签内容。</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">外观样式</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>标签字号</span></div>
          <NumberInput :model-value="props.node.style.tabSize" :min="12" :max="40" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('tabSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>标题字号</span></div>
          <NumberInput :model-value="props.node.style.titleSize" :min="14" :max="64" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('titleSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>正文字号</span></div>
          <NumberInput :model-value="props.node.style.fontSize" :min="12" :max="48" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('fontSize', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>标签圆角</span></div>
          <NumberInput :model-value="props.node.style.tabRadius" :min="0" :max="60" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('tabRadius', v)" />
        </div>
        <div class="field">
          <div class="field-label"><span>卡片圆角</span></div>
          <NumberInput :model-value="props.node.style.cardRadius" :min="0" :max="80" :step="1" suffix="px" @update:model-value="(v) => setStyleNumber('cardRadius', v)" />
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
.tab-item-card {
  padding: 9px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.tab-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.tab-item-head strong {
  font-size: 12px;
  color: var(--text-2);
}
.tab-item-ops {
  display: inline-flex;
}
.tab-item-ops button {
  width: 22px;
  height: 22px;
  margin-left: 2px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.tab-item-ops button:hover:not(:disabled) {
  background: #fff;
  color: var(--text);
  box-shadow: 0 1px 3px rgba(14, 27, 28, 0.12);
}
.tab-item-ops button.is-danger:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.tab-item-ops button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
</style>
