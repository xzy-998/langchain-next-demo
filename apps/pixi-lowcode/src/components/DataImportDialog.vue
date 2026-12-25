<script setup lang="ts">
/**
 * 数据导入弹窗：支持从 Excel 复制粘贴或读取 CSV / TSV / TXT 文本文件，
 * 实时解析预览表格数据，并导入到当前表格/图表节点，或在页面中新建表格、图表。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import { vFieldLabels } from '@/lib/fieldLabels';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { findNode } from '@/shared/nodeOps';
import { parseDelimitedText, type ParsedTable } from '@/shared/tabular';
import type { ChartNode, ChartType, SceneNode, TableNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';

const emit = defineEmits<{ (e: 'close'): void }>();
const store = useEditorStore();
const toast = useToastStore();

/** 导入目标支持的图表类型 */
type ImportChartType = 'bar' | 'hbar' | 'line' | 'area' | 'pie' | 'donut' | 'radar' | 'scatter';
/** 分隔符选择：自动探测或指定一种 */
type DelimiterChoice = ',' | '\t' | ';' | 'auto';
/** 无可选目标时的新建输出类型 */
type OutputType = 'table' | 'chart';

interface DelimiterOption {
  value: DelimiterChoice;
  label: string;
}

/** 预览区最多展示的数据行数 */
const MAX_PREVIEW_ROWS = 8;
/** 解析时最多保留的数据行数 */
const PARSE_MAX_ROWS = 500;

/** 文本框示例占位内容：展示可直接从 Excel 粘贴的 CSV 形式 */
const SAMPLE_TEXT = ['姓名,年龄,城市', '张三,28,北京', '李四,35,上海', '王五,31,广州'].join('\n');

const DELIMITER_OPTIONS: DelimiterOption[] = [
  { value: 'auto', label: '自动检测' },
  { value: ',', label: '逗号（,）' },
  { value: '\t', label: '制表符（Tab）' },
  { value: ';', label: '分号（;）' },
];

/** 解析结果中分隔符对应的中文名称 */
const DELIMITER_NAMES: Record<ParsedTable['delimiter'], string> = {
  ',': '逗号',
  '\t': '制表符',
  ';': '分号',
};

const CHART_TYPE_OPTIONS: { value: ImportChartType; label: string }[] = [
  { value: 'bar', label: '柱状图' },
  { value: 'hbar', label: '条形图' },
  { value: 'line', label: '折线图' },
  { value: 'area', label: '面积图' },
  { value: 'pie', label: '饼图' },
  { value: 'donut', label: '环形图' },
  { value: 'radar', label: '雷达图' },
  { value: 'scatter', label: '散点图' },
];

const OUTPUT_TYPE_OPTIONS: { value: OutputType; label: string }[] = [
  { value: 'table', label: '新建表格' },
  { value: 'chart', label: '新建图表' },
];

const fileInput = ref<HTMLInputElement | null>(null);
const rawText = ref('');
const delimiter = ref<DelimiterChoice>('auto');
const hasHeader = ref(true);
const parsed = ref<ParsedTable | null>(null);
const parseError = ref('');
const importError = ref('');
const fileName = ref('');
const fileError = ref('');
/** 记录鼠标是否在遮罩上按下，避免从面板内拖选到遮罩时误关闭 */
const maskDownOnSelf = ref(false);

/** 判断图表类型是否属于导入支持的六种类型 */
function isImportChartType(type: ChartType): type is ImportChartType {
  return (
    type === 'bar' ||
    type === 'hbar' ||
    type === 'line' ||
    type === 'area' ||
    type === 'pie' ||
    type === 'donut' ||
    type === 'radar' ||
    type === 'scatter'
  );
}

/** 根据 store.dataImportTargetId 在当前页定位导入目标节点（支持分组内节点） */
const targetNode = computed<SceneNode | null>(() => {
  const id = store.dataImportTargetId;
  const page = store.currentPage;
  if (!id || !page) return null;
  return findNode(page.nodes, id);
});

/** 导入目标为表格节点时返回该节点 */
const targetTable = computed<TableNode | null>(() => {
  const node = targetNode.value;
  return node && node.type === 'table' ? node : null;
});

/** 导入目标为图表节点时返回该节点 */
const targetChart = computed<ChartNode | null>(() => {
  const node = targetNode.value;
  return node && node.type === 'chart' ? node : null;
});

/** 当前是否存在可直接覆盖的表格或图表目标 */
const hasImportTarget = computed(() => targetTable.value !== null || targetChart.value !== null);

/** 避免模板中重复写目标类型与名称 */
const targetLabel = computed(() => {
  if (targetTable.value) return `导入到表格：${targetTable.value.name}`;
  if (targetChart.value) return `导入到图表：${targetChart.value.name}`;
  return '';
});

/** 无可选目标时选择的新建输出类型，打开弹窗时默认新建表格 */
const outputType = ref<OutputType>('table');

/** 初始图表类型：目标为图表时沿用其类型，否则默认柱状图 */
function initialChartType(): ImportChartType {
  const chart = targetChart.value;
  if (chart && isImportChartType(chart.chartType)) return chart.chartType;
  return 'bar';
}

/** 图表类型选择值，在弹窗打开时按目标图表初始化 */
const chartType = ref<ImportChartType>(initialChartType());

/** 是否展示图表类型下拉：目标为图表，或选择新建图表时展示 */
const showChartType = computed(() => targetChart.value !== null || (!hasImportTarget.value && outputType.value === 'chart'));

/** 预览表格的数据行（仅前 8 行） */
const previewRows = computed(() => (parsed.value ? parsed.value.rows.slice(0, MAX_PREVIEW_ROWS) : []));

/** 预览中是否存在可导入的有效数据（至少一行数据且解析出列） */
const canImport = computed(() => !parseError.value && !!parsed.value && parsed.value.columnCount > 0 && parsed.value.rows.length > 0);

/** 当前解析结果使用的分隔符中文名称 */
const delimiterName = computed(() => (parsed.value ? DELIMITER_NAMES[parsed.value.delimiter] : ''));

/** 文本或解析选项变化时实时重算预览，最多解析 500 行 */
watch(
  [rawText, delimiter, hasHeader],
  () => {
    parseError.value = '';
    importError.value = '';
    if (!rawText.value.trim()) {
      parsed.value = null;
      return;
    }
    try {
      parsed.value = parseDelimitedText(rawText.value, {
        delimiter: delimiter.value,
        hasHeader: hasHeader.value,
        maxRows: PARSE_MAX_ROWS,
      });
    } catch (error) {
      parsed.value = null;
      parseError.value = error instanceof Error ? error.message : '解析数据失败，请检查粘贴内容与分隔符设置。';
    }
  },
  { immediate: true },
);

/** 切换分隔符选项 */
function onDelimiterChange(value: string | number): void {
  delimiter.value = value as DelimiterChoice;
}

/** 切换无可选目标时的新建输出类型 */
function onOutputTypeChange(value: string | number): void {
  outputType.value = value === 'chart' ? 'chart' : 'table';
}

/** 切换图表类型 */
function onChartTypeChange(value: string | number): void {
  const next = value as ChartType;
  if (isImportChartType(next)) chartType.value = next;
}

/** 触发隐藏的文件选择输入框 */
function chooseFile(): void {
  fileInput.value?.click();
}

/** 用户手动编辑文本时清除已读取文件提示 */
function onTextInput(): void {
  fileName.value = '';
  fileError.value = '';
}

/** 读取所选 CSV / TSV / 文本文件并按 UTF-8 填入粘贴框 */
function onFileChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  fileError.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result !== 'string') {
      fileError.value = `读取「${file.name}」失败：文件内容无法按 UTF-8 文本解析`;
      toast.error(fileError.value);
      return;
    }
    rawText.value = reader.result;
    fileName.value = file.name;
  };
  reader.onerror = () => {
    fileError.value = `读取「${file.name}」失败，请确认文件未被占用或已损坏`;
    toast.error(fileError.value);
    input.value = '';
  };
  reader.onloadend = () => {
    input.value = '';
  };
  try {
    reader.readAsText(file, 'utf-8');
  } catch {
    fileError.value = `读取「${file.name}」失败，请重新选择文件`;
    toast.error(fileError.value);
    input.value = '';
  }
}

/** 确认导入：按目标类型调用 store，成功后关闭，失败时保留弹窗并提示 */
function confirmImport(): void {
  const table = parsed.value;
  if (!table || !canImport.value) return;
  importError.value = '';
  let options: { type?: 'table' | 'chart'; chartType?: ImportChartType };
  if (targetTable.value) {
    options = { type: 'table' };
  } else if (targetChart.value) {
    options = { type: 'chart', chartType: chartType.value };
  } else if (outputType.value === 'chart') {
    options = { type: 'chart', chartType: chartType.value };
  } else {
    options = { type: 'table' };
  }
  const nodeId = store.applyTableData(table, options);
  if (!nodeId) {
    importError.value = '导入失败：当前页面不可用或无法创建新的表格 / 图表节点，请调整后重试。';
    toast.error('数据导入失败');
    return;
  }
  // 成功提示由 store 统一给出，这里只负责关闭弹窗
  emit('close');
}

/** 关闭弹窗并通知父级同步 store 状态 */
function close(): void {
  emit('close');
}

/** 仅在遮罩本身按下鼠标时允许点击遮罩关闭 */
function onMaskDown(event: MouseEvent): void {
  maskDownOnSelf.value = event.target === event.currentTarget;
}

/** 点击遮罩空白处关闭弹窗；若 mousedown 发生在面板内则忽略 */
function onMaskClick(event: MouseEvent): void {
  const shouldClose = maskDownOnSelf.value && event.target === event.currentTarget;
  maskDownOnSelf.value = false;
  if (shouldClose) close();
}

/** Esc 关闭数据导入弹窗 */
function onKeyDown(event: KeyboardEvent): void {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    close();
  }
}

/** 挂载时监听 Esc 关闭弹窗 */
onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
});

/** 卸载时移除全局按键监听，避免弹窗关闭后残留 */
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
});
</script>

<template>
  <!-- 数据导入弹窗：通过 Teleport 挂载到 body，覆盖整个编辑器 -->
  <Teleport to="body">
    <div v-modal-focus class="modal-mask import-mask" @mousedown="onMaskDown" @click="onMaskClick">
      <div class="modal-card import-modal" role="dialog" aria-modal="true" aria-label="导入数据">
        <!-- 标题区：说明支持的数据来源 -->
        <div class="modal-head">
          <div>
            <div class="modal-title">导入数据</div>
            <div class="modal-sub">从 Excel 复制单元格区域后直接粘贴，或选择 CSV / TSV 文本文件，确认预览后导入到表格或图表。</div>
          </div>
          <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="close">
            <UiIcon name="close" :size="18" />
          </button>
        </div>

        <div v-field-labels class="modal-body import-body">
          <!-- 数据来源：多行粘贴文本框与本地文件读取 -->
          <section class="import-section">
            <div class="import-title"><span>数据来源</span></div>
            <textarea
              v-model="rawText"
              class="textarea import-textarea"
              :placeholder="SAMPLE_TEXT"
              aria-label="粘贴表格数据"
              spellcheck="false"
              @input="onTextInput"
            ></textarea>
            <div class="import-source-row">
              <input
                ref="fileInput"
                class="sr-only"
                type="file"
                accept=".csv,.tsv,.txt,text/csv,text/plain"
                aria-label="选择 CSV、TSV 或 TXT 文本文件"
                @change="onFileChange"
              />
              <button type="button" class="btn btn-sm" @click="chooseFile">
                <UiIcon name="upload" :size="14" />
                <span>选择文件</span>
              </button>
              <span v-if="fileName" class="import-file-name">已读取：{{ fileName }}</span>
              <span v-else class="import-file-hint">支持 .csv / .tsv / .txt，UTF-8 编码</span>
            </div>
            <div v-if="fileError" class="import-error-banner" role="alert">
              <UiIcon name="warning" :size="14" />
              <span>{{ fileError }}</span>
            </div>
          </section>

          <!-- 解析选项：分隔符与首行表头开关 -->
          <section class="import-section">
            <div class="import-title"><span>解析选项</span></div>
            <div class="import-options">
              <div class="field import-option">
                <div class="field-label"><span>分隔符</span></div>
                <SelectInput :model-value="delimiter" :options="DELIMITER_OPTIONS" @update:model-value="onDelimiterChange" />
              </div>
              <div class="field import-option">
                <div class="field-label"><span>首行作为表头</span><em>{{ hasHeader ? '已开启' : '已关闭' }}</em></div>
                <div class="import-toggle-box">
                  <span>把第一行识别为列标题</span>
                  <ToggleInput v-model="hasHeader" label="首行作为表头" />
                </div>
              </div>
            </div>
          </section>

          <!-- 实时预览：行列统计与前 8 行表格预览 -->
          <section class="import-section">
            <div class="import-preview-head">
              <div class="import-title import-title-inline"><span>数据预览</span></div>
              <div v-if="parsed && canImport" class="import-stats">
                <span class="badge">{{ parsed.rowCount }} 行</span>
                <span class="badge badge-mint">{{ parsed.columnCount }} 列</span>
                <span class="badge badge-gold">分隔符：{{ delimiterName }}</span>
              </div>
            </div>

            <div v-if="!rawText.trim()" class="import-empty">
              <UiIcon name="database" :size="22" />
              <strong>还没有可预览的数据</strong>
              <span>把 Excel 中的单元格区域复制后粘贴到上方文本框，或点击「选择文件」读取 CSV / TSV 文件。</span>
            </div>
            <div v-else-if="parseError" class="import-error-banner" role="alert">
              <UiIcon name="warning" :size="14" />
              <span>{{ parseError }}</span>
            </div>
            <div v-else-if="!canImport" class="import-empty">
              <UiIcon name="warning" :size="22" />
              <strong>未解析到数据行</strong>
              <span>请检查分隔符或表头设置，确保内容包含至少一行表头和一行数据。</span>
            </div>
            <template v-else-if="parsed">
              <div class="import-preview-wrap">
                <table class="import-preview-table">
                  <thead>
                    <tr>
                      <th v-for="(header, index) in parsed.headers" :key="index">{{ header }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, rowIndex) in previewRows" :key="rowIndex">
                      <td v-for="(cell, colIndex) in row" :key="colIndex">{{ cell }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="import-preview-foot">
                <span>
                  预览前 {{ previewRows.length }} 行<template v-if="parsed.rowCount > previewRows.length">（共 {{ parsed.rowCount }} 行数据）</template>
                </span>
                <span>最多解析 {{ PARSE_MAX_ROWS }} 行数据</span>
              </div>
            </template>
          </section>

          <!-- 导入目标：覆盖当前表格/图表，或新建节点并选择图表类型 -->
          <section class="import-section">
            <div class="import-title"><span>导入目标</span></div>
            <div v-if="targetTable" class="import-target-card">
              <UiIcon name="grid" :size="16" />
              <div class="import-target-text">
                <strong>{{ targetLabel }}</strong>
                <span>导入后将覆盖该表格的列标题与数据行，并按内容重新估算列宽。</span>
              </div>
            </div>
            <div v-else-if="targetChart" class="import-target-card">
              <UiIcon name="chartBar" :size="16" />
              <div class="import-target-text">
                <strong>{{ targetLabel }}</strong>
                <span>导入后将根据表格数据更新该图表的分类与数据系列。</span>
              </div>
            </div>
            <template v-else>
              <div class="import-target-card">
                <UiIcon name="plus" :size="16" />
                <div class="import-target-text">
                  <strong>在工作区新建节点</strong>
                  <span>当前没有指定表格或图表作为导入目标，请选择要新建的节点类型。</span>
                </div>
              </div>
              <div class="import-new-row">
                <div class="field import-new-field">
                  <div class="field-label"><span>输出类型</span></div>
                  <SegInput :model-value="outputType" :options="OUTPUT_TYPE_OPTIONS" @update:model-value="onOutputTypeChange" />
                </div>
              </div>
            </template>
            <div v-if="showChartType" class="field import-chart-field">
              <div class="field-label"><span>图表类型</span></div>
              <SelectInput :model-value="chartType" :options="CHART_TYPE_OPTIONS" @update:model-value="onChartTypeChange" />
            </div>
            <div class="field-hint">图表导入会把首列作为分类标签、其余数值列作为数据系列；无法解析的数字按 0 处理。</div>
          </section>

          <!-- 导入失败提示：保留弹窗便于用户调整后重试 -->
          <div v-if="importError" class="import-error-banner import-error-bottom" role="alert">
            <UiIcon name="warning" :size="14" />
            <span>{{ importError }}</span>
          </div>
        </div>

        <!-- 底部操作区：取消或确认导入 -->
        <div class="modal-foot">
          <button type="button" class="btn" @click="close">取消</button>
          <button type="button" class="btn btn-primary" :disabled="!canImport" @click="confirmImport">
            <UiIcon name="check" :size="15" />
            <span>导入</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.import-mask {
  z-index: 8200;
}
.import-modal {
  max-width: 880px;
  width: 100%;
}
.import-body {
  padding: 14px 22px 16px;
}
.import-section {
  padding: 12px 0;
  border-bottom: 1px solid var(--line-soft);
}
.import-section:first-child {
  padding-top: 0;
}
.import-section:last-of-type {
  border-bottom: none;
}
.import-title {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.02em;
}
.import-title > span {
  position: relative;
  padding-left: 9px;
}
.import-title > span::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 13px;
  margin-top: -6.5px;
  border-radius: 2px;
  background: var(--gold);
}
.import-title-inline {
  margin-bottom: 0;
}
.import-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 24px;
  margin-bottom: 8px;
}
.import-preview-head .import-title {
  margin-bottom: 0;
}
.import-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.import-stats .badge {
  margin-left: 6px;
}
.import-textarea {
  height: 120px;
  min-height: 120px;
  font-family: var(--font-mono);
  font-size: 12px;
}
.import-source-row {
  display: flex;
  align-items: center;
  margin-top: 8px;
}
.import-source-row .btn .ui-icon {
  margin-right: 5px;
}
.import-file-name,
.import-file-hint {
  min-width: 0;
  margin-left: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  color: var(--muted);
}
.import-file-name {
  color: var(--pine-3);
  font-weight: 600;
}
.import-options {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -6px -10px;
}
.import-options .import-option {
  flex: 1 1 230px;
  min-width: 0;
  margin: 0 6px 10px;
}
.import-toggle-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: var(--radius-s);
  background: #fff;
  font-size: 12px;
  color: var(--text-2);
}
.import-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  border: 1px dashed var(--line);
  border-radius: 9px;
  background: var(--paper);
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
  text-align: center;
}
.import-empty .ui-icon {
  margin-bottom: 6px;
  color: var(--pine-3);
}
.import-empty strong {
  margin-bottom: 2px;
  color: var(--text-2);
  font-size: 13px;
}
.import-preview-wrap {
  max-height: 240px;
  overflow: auto;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fff;
}
.import-preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  color: var(--text-2);
}
.import-preview-table th,
.import-preview-table td {
  max-width: 240px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--line-soft);
  overflow: hidden;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.import-preview-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--paper-2);
  color: var(--text);
  font-weight: 600;
}
.import-preview-table tr:last-child td {
  border-bottom: none;
}
.import-preview-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 11px;
  color: var(--faint);
}
.import-target-card {
  display: flex;
  align-items: flex-start;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.import-target-card > .ui-icon {
  flex: none;
  margin-top: 2px;
  margin-right: 8px;
  color: var(--pine-3);
}
.import-target-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.import-target-text strong {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text);
}
.import-target-text span {
  margin-top: 2px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--muted);
}
.import-new-row {
  margin-top: 10px;
}
.import-new-field {
  max-width: 320px;
}
.import-chart-field {
  max-width: 320px;
  margin-top: 10px;
}
.import-error-banner {
  display: flex;
  align-items: flex-start;
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 12px;
  line-height: 1.6;
}
.import-error-banner .ui-icon {
  flex: none;
  margin-top: 2px;
  margin-right: 6px;
}
.import-error-bottom {
  margin-top: 12px;
}
.import-body .field-hint {
  margin-top: 8px;
}
.modal-foot .btn .ui-icon {
  margin-right: 5px;
}
@media (max-width: 640px) {
  .import-options .import-option {
    flex-basis: 100%;
  }
  .import-preview-head {
    flex-direction: column;
    align-items: flex-start;
  }
  .import-stats {
    justify-content: flex-start;
    margin-top: 6px;
    margin-left: -6px;
  }
  .import-new-field,
  .import-chart-field {
    max-width: none;
  }
}
</style>
