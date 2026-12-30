<script setup lang="ts">
/**
 * 拖拽排序 / 拖拽分类节点专属属性：题目说明、玩法模式、排序项或卡片列表、
 * 分类组归属、正确顺序重置、排列方向、乱序与变量、反馈解析与外观样式。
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

/** 玩法模式选项：拖拽排序 / 拖拽分类 */
const modeOptions = [
  { value: 'order', label: '拖拽排序' },
  { value: 'classify', label: '拖拽分类' },
];

/** 当前是否分类玩法 */
const isClassify = computed(() => props.node.mode === 'classify');

/** 切换玩法模式：切到分类且分类组不足 2 组时生成 2 个初始分类并轮流分配卡片 */
function setMode(value: string): void {
  set('切换排序玩法模式', (n) => {
    if (value === 'classify') {
      n.mode = 'classify';
      n.instantCheck = n.instantCheck !== false;
      if (!Array.isArray(n.categories) || n.categories.length < 2) {
        const first = { id: createId('cat'), label: '分类一', accepts: [] as string[] };
        const second = { id: createId('cat'), label: '分类二', accepts: [] as string[] };
        n.items.forEach((item, index) => {
          (index % 2 === 0 ? first : second).accepts.push(item.id);
        });
        n.categories = [first, second];
      }
    } else {
      n.mode = 'order';
      n.categories = [];
    }
  }, false);
}

/** 修改分类组名称 */
function setCategoryLabel(index: number, label: string): void {
  set('修改分类名称', (n) => {
    const cat = n.categories?.[index];
    if (cat) cat.label = label;
  });
}

/** 添加分类组（最多 4 组） */
function addCategory(): void {
  set('添加分类组', (n) => {
    if (!Array.isArray(n.categories) || n.categories.length >= 4) return;
    n.categories.push({ id: createId('cat'), label: `分类 ${n.categories.length + 1}`, accepts: [] });
  }, false);
}

/** 删除分类组，并把名下卡片并入第一个剩余分类（至少保留 2 组） */
function removeCategory(index: number): void {
  set('删除分类组', (n) => {
    if (!Array.isArray(n.categories) || n.categories.length <= 2) return;
    const [removed] = n.categories.splice(index, 1);
    const target = n.categories[0];
    if (removed && target) {
      for (const id of removed.accepts) {
        if (!target.accepts.includes(id)) target.accepts.push(id);
      }
    }
  }, false);
}

/** 修改某张卡片所属分类：先从所有分类移除再归入目标分类 */
function setItemCategory(itemId: string, categoryId: string): void {
  set('修改卡片所属分类', (n) => {
    const cats = n.categories ?? [];
    for (const cat of cats) cat.accepts = cat.accepts.filter((id) => id !== itemId);
    const target = cats.find((cat) => cat.id === categoryId);
    if (target) target.accepts.push(itemId);
  }, false);
}

/** 查询某张卡片当前所属分类 ID；未归属时返回空串 */
function categoryOfItem(itemId: string): string {
  return (props.node.categories ?? []).find((cat) => cat.accepts.includes(itemId))?.id ?? '';
}

/** 分类下拉选项：随分类组名称与数量实时更新 */
const categoryOptions = computed(() =>
  (props.node.categories ?? []).map((cat) => ({ value: cat.id, label: cat.label || '未命名分类' })),
);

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
    n.items.push({ id, text: n.mode === 'classify' ? `卡片 ${n.items.length + 1}` : `排序项 ${n.items.length + 1}` });
    if (n.mode === 'classify') {
      // 分类模式新卡片默认归入第一个分类，编辑后可再调整
      const first = n.categories?.[0];
      if (first && !first.accepts.includes(id)) first.accepts.push(id);
    } else if (n.correctOrder.length > 0) {
      n.correctOrder.push(id);
    }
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
    if (Array.isArray(n.categories)) {
      for (const cat of n.categories) cat.accepts = cat.accepts.filter((id) => id !== removed.id);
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
        <TextInput :model-value="props.node.prompt" multiline :maxlength="2000" :placeholder="isClassify ? '输入分类要求，如：把下面的卡片放进正确的分类框' : '输入排序要求'" @update:model-value="(v) => set('编辑排序题目', (n) => { n.prompt = v; })" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>玩法模式</span></div>
        <SegInput :model-value="props.node.mode ?? 'order'" :options="modeOptions" @update:model-value="(v) => setMode(String(v))" />
        <div class="field-hint">{{ isClassify ? '把条目拖入对应分类框（也支持点选卡片再点分类框）；放对即锁定打勾，放错抖动退回。' : '拖动条目调整先后顺序，点击检查顺序判定。' }}</div>
      </div>
      <template v-if="isClassify">
        <div class="toggle-row insp-row-space">
          <span>放下即判定</span>
          <ToggleInput :model-value="props.node.instantCheck !== false" label="切换即时判定" @update:model-value="(v) => set('切换分类即时判定', (n) => { n.instantCheck = v; }, false)" />
        </div>
        <div class="field-hint">开启时每放下一张卡片立即判定对错；关闭后需点击「检查分类」统一判定。</div>
      </template>
      <template v-else>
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
      </template>
      <div class="field insp-row-space">
        <div class="field-label"><span>{{ isClassify ? '分类结果写入变量' : '排序结果写入变量' }}</span></div>
        <SelectInput :model-value="props.node.variableName" :options="variableOptions" @update:model-value="(v) => set('修改结果变量', (n) => { n.variableName = String(v); }, false)" />
        <div class="field-hint">{{ isClassify ? '全部分类正确时写入 1，否则写入 0，便于后续页面用条件判断分支。' : '排序正确时写入 1，否则写入 0，便于后续页面用条件判断分支。' }}</div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>{{ isClassify ? '卡片' : '排序项' }}（{{ props.node.items.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.items.length >= 30" @click="addItem">+ {{ isClassify ? '添加卡片' : '添加排序项' }}</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(item, index) in props.node.items" :key="item.id" class="item-row">
        <span class="item-index">{{ index + 1 }}</span>
        <div class="item-text">
          <TextInput :model-value="item.text" :placeholder="isClassify ? '卡片文字' : '排序项文字'" :maxlength="300" @update:model-value="(v) => setItemText(index, v)" />
          <div v-if="isClassify" class="item-cat">
            <SelectInput :model-value="categoryOfItem(item.id)" :options="categoryOptions" @update:model-value="(v) => setItemCategory(item.id, String(v))" />
          </div>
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
      <div v-if="!isClassify" class="order-box">
        <div class="field-hint">{{ orderHint }}</div>
        <button type="button" class="insp-add-btn" @click="resetCorrectOrder">按当前顺序作为正确顺序</button>
      </div>
      <div class="field-hint">{{ isClassify ? '每张卡片在下方下拉框中选择所属分类；列表最多 30 张，至少保留 2 张。' : '最多 30 个排序项，至少保留 2 个；列表自上而下的顺序即正确顺序。' }}</div>
    </div>
  </section>

  <section v-if="isClassify" class="insp-section">
    <div class="insp-section-title">
      <span>分类组（{{ (props.node.categories ?? []).length }} / 4）</span>
      <button type="button" class="insp-link-btn" :disabled="(props.node.categories ?? []).length >= 4" @click="addCategory">+ 添加分类</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(cat, index) in (props.node.categories ?? [])" :key="cat.id" class="item-row">
        <span class="item-index">{{ index + 1 }}</span>
        <div class="item-text">
          <TextInput :model-value="cat.label" placeholder="分类名称" :maxlength="30" @update:model-value="(v) => setCategoryLabel(index, v)" />
        </div>
        <button
          type="button"
          class="item-remove"
          :disabled="(props.node.categories ?? []).length <= 2"
          title="删除该分类"
          aria-label="删除分类"
          @click="removeCategory(index)"
        >
          ×
        </button>
      </div>
      <div class="field-hint">至少保留 2 组、最多 4 组；删除分类时其名下卡片并入第 1 个分类。</div>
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
.item-cat {
  margin-top: 6px;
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
