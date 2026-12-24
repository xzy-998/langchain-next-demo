<script setup lang="ts">
/**
 * 数据表格节点专属属性：表头列、单元格数据矩阵、列宽权重与表格样式。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import type { TableNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: TableNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: TableNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'table') fn(n);
  }, { coalesce });
}

const alignOptions = [
  { value: 'left', label: '左对齐' },
  { value: 'center', label: '居中' },
  { value: 'right', label: '右对齐' },
];

/** 当前表格的总行数（含表头）提示 */
const sizeHint = computed(() => `${props.node.columns.length} 列 × ${props.node.rows.length} 行数据`);

function setColumn(index: number, name: string): void {
  set('修改表头', (n) => {
    n.columns[index] = name;
  });
}

function addColumn(): void {
  set('添加列', (n) => {
    if (n.columns.length >= 10) return;
    n.columns.push(`列 ${n.columns.length + 1}`);
    for (const row of n.rows) row.push('');
    n.columnWeights.push(1);
  }, false);
}

function removeColumn(index: number): void {
  set('删除列', (n) => {
    if (n.columns.length <= 2) return;
    n.columns.splice(index, 1);
    for (const row of n.rows) row.splice(index, 1);
    n.columnWeights.splice(index, 1);
  }, false);
}

function setColumnWeight(index: number, weight: number): void {
  set('修改列宽权重', (n) => {
    n.columnWeights[index] = Math.max(0.2, Math.min(10, weight));
  });
}

function setCell(rowIndex: number, colIndex: number, value: string): void {
  set('编辑单元格', (n) => {
    const row = n.rows[rowIndex];
    if (row) row[colIndex] = value;
  });
}

function addRow(): void {
  set('添加行', (n) => {
    if (n.rows.length >= 30) return;
    n.rows.push(n.columns.map(() => ''));
  }, false);
}

function removeRow(index: number): void {
  set('删除行', (n) => {
    if (n.rows.length <= 1) return;
    n.rows.splice(index, 1);
  }, false);
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">
      <span>表格结构</span>
      <em class="insp-count">{{ sizeHint }}</em>
    </div>
    <div class="insp-section-body">
      <button type="button" class="btn btn-sm btn-block insp-import-btn" @click="store.openDataImport(props.node.id)">
        导入数据
      </button>
      <div class="field-hint insp-import-hint">支持从 CSV、Excel 或表格粘贴导入表头与数据行。</div>
      <div v-for="(column, colIndex) in props.node.columns" :key="`col-${colIndex}`" class="col-row">
        <span class="col-index">{{ colIndex + 1 }}</span>
        <div class="col-main">
          <TextInput :model-value="column" placeholder="表头名称" :maxlength="16" @update:model-value="(v) => setColumn(colIndex, v)" />
          <div class="col-weight">
            <span>权重</span>
            <NumberInput :model-value="props.node.columnWeights[colIndex] ?? 1" :min="0.2" :max="10" :step="0.1" :precision="2" @update:model-value="(v) => setColumnWeight(colIndex, v)" />
          </div>
        </div>
        <button type="button" class="col-remove" :disabled="props.node.columns.length <= 2" title="删除该列" aria-label="删除该列" @click="removeColumn(colIndex)">×</button>
      </div>
      <button type="button" class="insp-add-btn" :disabled="props.node.columns.length >= 10" @click="addColumn">+ 添加一列</button>
      <div class="field-hint">列宽权重决定各列宽度占比，例如 [1.4, 1, 1, 0.9]。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>数据行（{{ props.node.rows.length }}）</span>
      <button type="button" class="insp-link-btn" :disabled="props.node.rows.length >= 30" @click="addRow">+ 添加行</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(row, rowIndex) in props.node.rows" :key="`row-${rowIndex}`" class="data-row">
        <div class="data-row-head">
          <span class="row-index">第 {{ rowIndex + 1 }} 行</span>
          <button type="button" class="row-remove" :disabled="props.node.rows.length <= 1" @click="removeRow(rowIndex)">删除此行</button>
        </div>
        <div v-for="(column, colIndex) in props.node.columns" :key="`cell-${rowIndex}-${colIndex}`" class="cell-row">
          <span class="cell-col-name ellipsis">{{ column }}</span>
          <TextInput :model-value="row[colIndex] ?? ''" placeholder="单元格内容" :maxlength="40" @update:model-value="(v) => setCell(rowIndex, colIndex, v)" />
        </div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">表格样式</div>
    <div class="insp-section-body">
      <div class="field-grid">
        <div class="field">
          <div class="field-label"><span>表头背景</span></div>
          <ColorInput :model-value="props.node.style.headerBg" compact @update:model-value="(v) => set('修改表头背景', (n) => { n.style.headerBg = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>表头文字</span></div>
          <ColorInput :model-value="props.node.style.headerColor" compact @update:model-value="(v) => set('修改表头文字', (n) => { n.style.headerColor = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>行背景</span></div>
          <ColorInput :model-value="props.node.style.rowBg" compact @update:model-value="(v) => set('修改行背景', (n) => { n.style.rowBg = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>隔行背景</span></div>
          <ColorInput :model-value="props.node.style.altRowBg" compact @update:model-value="(v) => set('修改隔行背景', (n) => { n.style.altRowBg = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>边框颜色</span></div>
          <ColorInput :model-value="props.node.style.borderColor" compact @update:model-value="(v) => set('修改表格边框', (n) => { n.style.borderColor = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>文字颜色</span></div>
          <ColorInput :model-value="props.node.style.textColor" compact @update:model-value="(v) => set('修改表格文字', (n) => { n.style.textColor = v; })" />
        </div>
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>正文字号</span></div>
          <NumberInput :model-value="props.node.style.fontSize" :min="10" :max="40" :step="1" suffix="px" @update:model-value="(v) => set('修改表格字号', (n) => { n.style.fontSize = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>表头字号</span></div>
          <NumberInput :model-value="props.node.style.headerFontSize" :min="10" :max="40" :step="1" suffix="px" @update:model-value="(v) => set('修改表头字号', (n) => { n.style.headerFontSize = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>行高</span></div>
          <NumberInput :model-value="props.node.style.rowHeight" :min="24" :max="120" :step="1" suffix="px" @update:model-value="(v) => set('修改行高', (n) => { n.style.rowHeight = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>表头高度</span></div>
          <NumberInput :model-value="props.node.style.headerHeight" :min="24" :max="140" :step="1" suffix="px" @update:model-value="(v) => set('修改表头高度', (n) => { n.style.headerHeight = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>左右内边距</span></div>
          <NumberInput :model-value="props.node.style.paddingX" :min="0" :max="80" :step="1" suffix="px" @update:model-value="(v) => set('修改表格内边距', (n) => { n.style.paddingX = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>边框宽度</span></div>
          <NumberInput :model-value="props.node.style.borderWidth" :min="0" :max="8" :step="0.5" :precision="1" suffix="px" @update:model-value="(v) => set('修改表格边框宽度', (n) => { n.style.borderWidth = v; })" />
        </div>
        <div class="field">
          <div class="field-label"><span>外框圆角</span></div>
          <NumberInput :model-value="props.node.style.radius" :min="0" :max="200" :step="1" suffix="px" @update:model-value="(v) => set('修改表格圆角', (n) => { n.style.radius = v; })" />
        </div>
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>文字对齐</span></div>
        <SegInput :model-value="props.node.style.align" :options="alignOptions" @update:model-value="(v) => set('修改表格对齐', (n) => { n.style.align = v as TableNode['style']['align']; }, false)" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.insp-import-btn {
  margin-bottom: 6px;
}
.insp-import-hint {
  margin-top: 0;
  margin-bottom: 8px;
}
.insp-count {
  font-style: normal;
  font-size: 11px;
  font-family: var(--font-mono);
  color: var(--faint);
}
.col-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 8px;
}
.col-index {
  width: 16px;
  flex: none;
  padding-top: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--faint);
}
.col-main {
  flex: 1;
  min-width: 0;
}
.col-weight {
  display: flex;
  align-items: center;
  margin-top: 4px;
}
.col-weight span {
  flex: none;
  margin-right: 6px;
  font-size: 11px;
  color: var(--muted);
}
.col-weight > :last-child {
  flex: 1;
  min-width: 0;
}
.col-remove {
  width: 22px;
  height: 22px;
  flex: none;
  margin-left: 4px;
  margin-top: 4px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--faint);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.col-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.col-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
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
  margin-top: 2px;
}
.insp-add-btn:hover:not(:disabled) {
  background: var(--paper-2);
  border-color: var(--pine-3);
}
.insp-add-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.data-row {
  padding: 8px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.data-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.row-index {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
}
.row-remove {
  border: none;
  background: transparent;
  color: var(--faint);
  font-size: 11px;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
}
.row-remove:hover:not(:disabled) {
  color: var(--danger);
  background: var(--danger-soft);
}
.row-remove:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.cell-row {
  display: flex;
  align-items: center;
  margin-top: 4px;
}
.cell-col-name {
  width: 64px;
  flex: none;
  margin-right: 6px;
  font-size: 11px;
  color: var(--muted);
}
.cell-row > :last-child {
  flex: 1;
  min-width: 0;
}
</style>
