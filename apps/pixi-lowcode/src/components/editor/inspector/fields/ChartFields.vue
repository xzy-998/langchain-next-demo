<script setup lang="ts">
/**
 * 数据图表节点专属属性：图表类型、标题、分类、系列（名称/颜色/数值）、
 * 图例/数值/网格/坐标轴开关、数值前缀后缀、配色与圆角等外观选项。
 */
import { computed } from 'vue';
import ColorInput from '@/components/ui/ColorInput.vue';
import NumberInput from '@/components/ui/NumberInput.vue';
import SegInput from '@/components/ui/SegInput.vue';
import SelectInput from '@/components/ui/SelectInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { CHART_PALETTE } from '@/shared/palette';
import type { ChartNode, ChartOptions, ChartType } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ node: ChartNode }>();
const store = useEditorStore();

function set(label: string, fn: (n: ChartNode) => void, coalesce = true): void {
  store.updateNode(props.node.id, label, (n) => {
    if (n.type === 'chart') fn(n);
  }, { coalesce });
}

const typeOptions: { value: ChartType; label: string }[] = [
  { value: 'bar', label: '柱状图' },
  { value: 'hbar', label: '条形图' },
  { value: 'line', label: '折线图' },
  { value: 'area', label: '面积图' },
  { value: 'pie', label: '饼图' },
  { value: 'donut', label: '环形图' },
  { value: 'radar', label: '雷达图' },
  { value: 'scatter', label: '散点图' },
];

const isPie = computed(() => props.node.chartType === 'pie' || props.node.chartType === 'donut');
const isLine = computed(() => props.node.chartType === 'line' || props.node.chartType === 'area');
/** 是否为雷达图 */
const isRadar = computed(() => props.node.chartType === 'radar');
/** 是否为散点图 */
const isScatter = computed(() => props.node.chartType === 'scatter');
const showYAxis = computed(() => props.node.chartType === 'bar' || props.node.chartType === 'line' || props.node.chartType === 'area' || props.node.chartType === 'scatter' || props.node.chartType === 'radar');

/** 系列数值文本：逗号分隔，与分类一一对应 */
function valuesText(values: number[]): string {
  return values.join(', ');
}

function setType(value: ChartType): void {
  set('修改图表类型', (n) => {
    n.chartType = value;
    if ((value === 'pie' || value === 'donut') && n.series.length > 1) {
      n.series = n.series.slice(0, 1);
    }
  }, false);
}

function setSeriesName(index: number, name: string): void {
  set('修改系列名称', (n) => {
    const series = n.series[index];
    if (series) series.name = name;
  });
}

function setSeriesColor(index: number, color: string): void {
  set('修改系列颜色', (n) => {
    const series = n.series[index];
    if (series) series.color = color;
  });
}

/** 解析数值输入并按分类数量对齐，非法值归零 */
function setSeriesValues(index: number, raw: string): void {
  const parsed = raw
    .split(/[,，、\s]+/)
    .filter((token) => token.length > 0)
    .map((token) => Number(token))
    .map((value) => (Number.isFinite(value) ? value : 0));
  set('修改系列数值', (n) => {
    const series = n.series[index];
    if (!series) return;
    series.values = n.categories.map((_, i) => parsed[i] ?? 0);
  });
}

function addSeries(): void {
  set('添加系列', (n) => {
    const color = CHART_PALETTE[n.series.length % CHART_PALETTE.length];
    n.series.push({ name: `系列 ${n.series.length + 1}`, values: n.categories.map(() => 0), color });
  }, false);
}

function removeSeries(index: number): void {
  set('删除系列', (n) => {
    if (n.series.length <= 1) return;
    n.series.splice(index, 1);
  }, false);
}

function setCategoryName(index: number, name: string): void {
  set('修改分类名称', (n) => {
    n.categories[index] = name;
  });
}

function addCategory(): void {
  set('添加分类', (n) => {
    n.categories.push(`分类 ${n.categories.length + 1}`);
    for (const series of n.series) series.values.push(0);
  }, false);
}

function removeCategory(index: number): void {
  set('删除分类', (n) => {
    if (n.categories.length <= 2) return;
    n.categories.splice(index, 1);
    for (const series of n.series) series.values.splice(index, 1);
  }, false);
}

function patchOptions(label: string, patch: Partial<ChartOptions>, coalesce = true): void {
  set(label, (n) => {
    Object.assign(n.options, patch);
  }, coalesce);
}
</script>

<template>
  <section class="insp-section">
    <div class="insp-section-title">图表类型与标题</div>
    <div class="insp-section-body">
      <div class="field">
        <div class="field-label"><span>图表类型</span></div>
        <SelectInput :model-value="props.node.chartType" :options="typeOptions" @update:model-value="(v) => setType(v as ChartType)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>图表标题</span></div>
        <TextInput :model-value="props.node.title" placeholder="留空则不显示标题" :maxlength="60" @update:model-value="(v) => set('修改图表标题', (n) => { n.title = v; })" />
      </div>
      <button type="button" class="btn btn-sm btn-block insp-import-btn" @click="store.openDataImport(props.node.id)">
        导入数据
      </button>
      <div class="field-hint">支持从 CSV、Excel 或表格粘贴导入分类与系列数值。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>分类（{{ props.node.categories.length }}）</span>
      <button type="button" class="insp-link-btn" @click="addCategory">+ 添加分类</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(category, index) in props.node.categories" :key="index" class="mini-row">
        <span class="mini-index">{{ index + 1 }}</span>
        <TextInput :model-value="category" :maxlength="16" placeholder="分类名称" @update:model-value="(v) => setCategoryName(index, v)" />
        <button type="button" class="mini-remove" :disabled="props.node.categories.length <= 2" title="删除分类" aria-label="删除分类" @click="removeCategory(index)">×</button>
      </div>
      <div class="insp-hint-line">柱状/折线图对应 X 轴刻度；饼图/环形图对应扇区名称。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">
      <span>数据系列（{{ props.node.series.length }}）</span>
      <button v-if="!isPie" type="button" class="insp-link-btn" @click="addSeries">+ 添加系列</button>
    </div>
    <div class="insp-section-body">
      <div v-for="(series, index) in props.node.series" :key="index" class="series-card">
        <div class="series-head">
          <span class="series-dot" :style="{ background: series.color || CHART_PALETTE[index % CHART_PALETTE.length] }"></span>
          <TextInput :model-value="series.name" :maxlength="20" placeholder="系列名称" @update:model-value="(v) => setSeriesName(index, v)" />
          <button v-if="!isPie && props.node.series.length > 1" type="button" class="mini-remove" title="删除系列" aria-label="删除系列" @click="removeSeries(index)">×</button>
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>数值（按分类顺序，用逗号分隔）</span></div>
          <TextInput :model-value="valuesText(series.values)" placeholder="如 42, 58, 65, 86" @update:model-value="(v) => setSeriesValues(index, v)" />
        </div>
        <div v-if="!isPie" class="field insp-row-space">
          <div class="field-label"><span>系列颜色</span></div>
          <ColorInput :model-value="series.color || CHART_PALETTE[index % CHART_PALETTE.length]" @update:model-value="(v) => setSeriesColor(index, v)" />
        </div>
      </div>
      <div v-if="isPie" class="insp-hint-line">饼图/环形图使用单个系列的数值，扇区颜色自动按调色板区分；分类数量即扇区数量。</div>
      <div v-if="!isPie && props.node.series.length > 1" class="insp-hint-line">多系列图表会自动在图例区展示各系列名称。</div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">显示选项</div>
    <div class="insp-section-body">
      <div class="toggle-row">
        <span>显示图例</span>
        <ToggleInput :model-value="props.node.options.showLegend" label="显示图例" @update:model-value="(v) => patchOptions('修改图例', { showLegend: v }, false)" />
      </div>
      <div class="toggle-row">
        <span>显示数值标签</span>
        <ToggleInput :model-value="props.node.options.showValues" label="显示数值" @update:model-value="(v) => patchOptions('修改数值标签', { showValues: v }, false)" />
      </div>
      <template v-if="!isPie">
        <div class="toggle-row">
          <span>显示横向网格线</span>
          <ToggleInput :model-value="props.node.options.showGrid" label="显示网格" @update:model-value="(v) => patchOptions('修改网格', { showGrid: v }, false)" />
        </div>
        <div class="toggle-row">
          <span>显示坐标轴</span>
          <ToggleInput :model-value="props.node.options.showAxis" label="显示坐标轴" @update:model-value="(v) => patchOptions('修改坐标轴', { showAxis: v }, false)" />
        </div>
      </template>
      <div v-if="isLine" class="toggle-row">
        <span>平滑曲线</span>
        <ToggleInput :model-value="props.node.options.smooth" label="平滑曲线" @update:model-value="(v) => patchOptions('修改曲线平滑', { smooth: v }, false)" />
      </div>
      <div v-if="!isPie" class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>数值前缀</span></div>
          <TextInput :model-value="props.node.options.valuePrefix" placeholder="如 ¥" :maxlength="8" @update:model-value="(v) => patchOptions('修改数值前缀', { valuePrefix: v })" />
        </div>
        <div class="field">
          <div class="field-label"><span>数值后缀</span></div>
          <TextInput :model-value="props.node.options.valueSuffix" placeholder="如 %、万" :maxlength="8" @update:model-value="(v) => patchOptions('修改数值后缀', { valueSuffix: v })" />
        </div>
      </div>
    </div>
  </section>

  <section class="insp-section">
    <div class="insp-section-title">坐标与样式</div>
    <div class="insp-section-body">
      <template v-if="!isPie">
        <div class="toggle-row">
          <span>纵轴下限自动</span>
          <ToggleInput :model-value="props.node.options.yMin === null" label="纵轴下限自动" @update:model-value="(v) => patchOptions('修改纵轴范围', { yMin: v ? null : 0 }, false)" />
        </div>
        <div v-if="props.node.options.yMin !== null" class="field insp-row-space">
          <div class="field-label"><span>纵轴最小值</span></div>
          <NumberInput :model-value="props.node.options.yMin ?? 0" :step="1" @update:model-value="(v) => patchOptions('修改纵轴范围', { yMin: v })" />
        </div>
        <div class="toggle-row insp-row-space">
          <span>纵轴上限自动</span>
          <ToggleInput :model-value="props.node.options.yMax === null" label="纵轴上限自动" @update:model-value="(v) => patchOptions('修改纵轴范围', { yMax: v ? null : 100 }, false)" />
        </div>
        <div v-if="props.node.options.yMax !== null" class="field insp-row-space">
          <div class="field-label"><span>纵轴最大值</span></div>
          <NumberInput :model-value="props.node.options.yMax ?? 100" :step="1" @update:model-value="(v) => patchOptions('修改纵轴范围', { yMax: v })" />
        </div>
      </template>
      <div v-if="!isPie" class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>标题字号</span></div>
          <NumberInput :model-value="props.node.options.titleSize" :min="12" :max="60" :step="1" suffix="px" @update:model-value="(v) => patchOptions('修改标题字号', { titleSize: v })" />
        </div>
        <div class="field">
          <div class="field-label"><span>标签字号</span></div>
          <NumberInput :model-value="props.node.options.fontSize" :min="10" :max="48" :step="1" suffix="px" @update:model-value="(v) => patchOptions('修改标签字号', { fontSize: v })" />
        </div>
        <div v-if="isScatter || isLine || isRadar" class="field">
          <div class="field-label"><span>数据点半径</span></div>
          <NumberInput :model-value="props.node.options.pointRadius" :min="1" :max="20" :step="1" suffix="px" @update:model-value="(v) => patchOptions('修改数据点半径', { pointRadius: v })" />
        </div>
      </div>
      <div v-if="isRadar" class="field insp-row-space">
        <div class="field-label"><span>雷达网格形状</span></div>
        <SelectInput
          :model-value="props.node.options.radarShape"
          :options="[
            { value: 'polygon', label: '多边形' },
            { value: 'circle', label: '同心圆' },
          ]"
          @update:model-value="(v) => patchOptions('修改雷达网格形状', { radarShape: v as ChartOptions['radarShape'] }, false)"
        />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>标题颜色</span></div>
        <ColorInput :model-value="props.node.options.titleColor" @update:model-value="(v) => patchOptions('修改标题颜色', { titleColor: v }, false)" />
      </div>
      <div class="field insp-row-space">
        <div class="field-label"><span>文字颜色</span></div>
        <ColorInput :model-value="props.node.options.textColor" @update:model-value="(v) => patchOptions('修改文字颜色', { textColor: v }, false)" />
      </div>
      <template v-if="showYAxis">
        <div class="field insp-row-space">
          <div class="field-label"><span>坐标轴颜色</span></div>
          <ColorInput :model-value="props.node.options.axisColor" @update:model-value="(v) => patchOptions('修改坐标轴颜色', { axisColor: v }, false)" />
        </div>
        <div class="field insp-row-space">
          <div class="field-label"><span>网格线颜色</span></div>
          <ColorInput :model-value="props.node.options.gridColor" @update:model-value="(v) => patchOptions('修改网格颜色', { gridColor: v }, false)" />
        </div>
      </template>
      <div class="field insp-row-space">
        <div class="field-label"><span>图表背景色</span></div>
        <ColorInput :model-value="props.node.options.background" allow-clear @update:model-value="(v) => patchOptions('修改图表背景', { background: v }, false)" />
        <div class="field-hint">留空（清除）时透明，显示页面背景。</div>
      </div>
      <div class="field-grid insp-row-space">
        <div class="field">
          <div class="field-label"><span>图表圆角</span></div>
          <NumberInput :model-value="props.node.options.radius" :min="0" :max="200" :step="1" suffix="px" @update:model-value="(v) => patchOptions('修改图表圆角', { radius: v })" />
        </div>
        <div class="field">
          <div class="field-label"><span>内边距</span></div>
          <NumberInput :model-value="props.node.options.padding" :min="8" :max="120" :step="1" suffix="px" @update:model-value="(v) => patchOptions('修改图表内边距', { padding: v })" />
        </div>
        <div v-if="props.node.chartType === 'bar' || props.node.chartType === 'hbar'" class="field">
          <div class="field-label"><span>柱条圆角</span></div>
          <NumberInput :model-value="props.node.options.barRadius" :min="0" :max="40" :step="1" suffix="px" @update:model-value="(v) => patchOptions('修改柱条圆角', { barRadius: v })" />
        </div>
        <div v-if="props.node.chartType === 'donut'" class="field">
          <div class="field-label"><span>环形内径</span></div>
          <NumberInput :model-value="props.node.options.donutInner" :min="0.3" :max="0.9" :step="0.02" :precision="2" @update:model-value="(v) => patchOptions('修改环形内径', { donutInner: v })" />
        </div>
      </div>
      <div v-if="!isPie" class="field insp-row-space">
        <div class="field-label"><span>图例位置</span></div>
        <SegInput :model-value="props.node.options.legendPosition" :options="[{ value: 'top', label: '顶部' }, { value: 'bottom', label: '底部' }]" @update:model-value="(v) => patchOptions('修改图例位置', { legendPosition: v as ChartOptions['legendPosition'] }, false)" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.insp-row-space {
  margin-top: 8px;
}
.insp-import-btn {
  margin-top: 10px;
}
.insp-hint-line {
  margin-top: 8px;
  font-size: 11px;
  line-height: 1.6;
  color: var(--faint);
}
.mini-row {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}
.mini-index {
  width: 16px;
  flex: none;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--faint);
}
.mini-row > :nth-child(2) {
  flex: 1;
  min-width: 0;
}
.mini-remove {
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
.mini-remove:hover:not(:disabled) {
  background: var(--danger-soft);
  color: var(--danger);
}
.mini-remove:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.series-card {
  padding: 9px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--paper);
}
.series-head {
  display: flex;
  align-items: center;
}
.series-dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  flex: none;
  margin-right: 7px;
}
.series-head > :nth-child(2) {
  flex: 1;
  min-width: 0;
}
.series-head .mini-remove {
  margin-left: 4px;
  margin-right: 0;
}
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  font-size: 12.5px;
  color: var(--text-2);
}
.toggle-row + .toggle-row {
  margin-top: 4px;
}
</style>
