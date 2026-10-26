<template>
  <div>
    <ExampleBlock title="BaseTable" tag="配置表格" :code="tableCode">
      <BaseTable
        :columns="tableColumns"
        :api="getExamplePage"
        :table-config="tableConfig"
        :search-collapse-count="6"
      >
        <template #btns>
          <BaseButton type="primary" :icon="Plus" @click="addExampleRow">新增数据</BaseButton>
        </template>
        <template #status="{ row }">
          <el-tag :type="row.status === '启用' ? 'success' : 'info'" effect="plain">{{ row.status }}</el-tag>
        </template>
        <template #action="{ row }">
          <BaseButton link type="primary" @click="viewExampleRow(row)">查看</BaseButton>
          <BaseButton link type="primary" @click="editExampleRow(row)">编辑</BaseButton>
          <BaseButton link type="primary" @click="copyExampleRow(row)">复制</BaseButton>
          <BaseButton link type="danger" @click="deleteExampleRow(row)">删除</BaseButton>
        </template>
      </BaseTable>
    </ExampleBlock>

    <ExampleBlock title="BaseEcharts / BasePieEcharts" tag="图表" :code="chartsCode">
      <div class="chart-grid">
        <div class="chart-item">
          <div class="chart-title">BaseEcharts</div>
          <BaseEcharts :options="barOptions" />
        </div>
        <div class="chart-item">
          <div class="chart-title">BasePieEcharts</div>
          <BasePieEcharts :options="pieOptions" />
        </div>
      </div>
    </ExampleBlock>

    <ExampleBlock title="BaseRenderTable" tag="动态报表" :code="reportCode">
      <div class="report-usage">
        <el-icon :size="30" color="#168bff"><DataAnalysis /></el-icon>
        <span>配置报表接口后按日、月、年加载报表</span>
      </div>
      <BaseRenderTable v-if="false" :options="reportOptions" />
    </ExampleBlock>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { DataAnalysis, Plus } from '@element-plus/icons-vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseEcharts from '@/components/BaseEcharts/index.vue'
import BasePieEcharts from '@/components/BasePieEcharts/index.vue'
import BaseRenderTable from '@/components/BaseRenderTable/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'
import ExampleBlock from '../ExampleBlock.vue'

const tableData = ref([
  { id: 'EX-001', name: '合同模板示例', owner: '合同管理员', status: '启用', updatedAt: '2026-07-22' },
  { id: 'EX-002', name: '合同签署示例', owner: '签署专员', status: '启用', updatedAt: '2026-07-21' },
  { id: 'EX-003', name: '履约跟踪示例', owner: '履约专员', status: '停用', updatedAt: '2026-07-20' },
])
const statusOptions = [
  { label: '启用', value: '启用' },
  { label: '停用', value: '停用' },
]
const tableColumns = [
  { type: 'index', label: '序号', width: 70, align: 'center' },
  { label: '示例名称', prop: 'name', type: 'input', search: true, minWidth: 180 },
  { label: '负责人', prop: 'owner', type: 'input', search: true, minWidth: 120 },
  { label: '状态', prop: 'status', type: 'select', data: statusOptions, search: true, minWidth: 100, align: 'center' },
  { label: '更新时间', prop: 'updatedAt', minWidth: 120, align: 'center' },
  { label: '操作', prop: 'action', width: 170, fixed: 'right', align: 'center' },
]
const tableConfig = {
  border: true,
  scrollbarAlwaysOn: true,
  class: 'myTable flowQuery-highlight-effect',
}
const reportOptions = [
  {
    type: 'date',
    label: '日报',
    tableConfigUrl: '/api/tender/report/config',
    tableExportUrl: '/api/tender/report/export',
  },
]

/** 判断文本是否包含搜索关键字。 */
function includesText(value, keyword) {
  if (!keyword) return true
  return String(value || '').includes(String(keyword))
}

/** 根据分页参数生成基础表格标准响应。 */
function createPageResult(list, params) {
  const pageNum = Number(params.pageNum || 1)
  const pageSize = Number(params.pageSize || 10)
  const start = (pageNum - 1) * pageSize
  return Promise.resolve({
    data: {
      list: list.slice(start, start + pageSize),
      total: list.length,
    },
  })
}

/** 生成柱状图展示配置。 */
const barOptions = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 36, right: 20, top: 30, bottom: 30 },
  xAxis: { type: 'category', data: ['模板', '签署', '备案', '履约'] },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: [18, 26, 14, 31], itemStyle: { color: '#168bff' } }],
}))

/** 生成饼图展示配置。 */
const pieOptions = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { formatter: '{name}' },
  series: [
    {
      type: 'pie',
      radius: ['45%', '68%'],
      data: [
        { name: '采购合同', value: 42 },
        { name: '工程合同', value: 31 },
        { name: '服务合同', value: 27 },
      ],
    },
  ],
}))

const tableCode = `<template>
  <BaseTable :columns="tableColumns" :api="getPage" :table-config="tableConfig">
    <template #action="{ row }">
      <BaseButton link type="primary" @click="viewRow(row)">查看</BaseButton>
    </template>
  </BaseTable>
</template>

<script setup>
import BaseButton from '@/components/BaseButton/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'
import { getPage } from '@/api/example'

const statusOptions = [
  { label: '启用', value: '启用' },
  { label: '停用', value: '停用' },
]
const tableColumns = [
  { type: 'index', label: '序号', width: 70, align: 'center' },
  { label: '示例名称', prop: 'name', type: 'input', search: true, minWidth: 180 },
  { label: '负责人', prop: 'owner', type: 'input', search: true, minWidth: 120 },
  { label: '状态', prop: 'status', type: 'select', data: statusOptions, search: true, minWidth: 100 },
  { label: '更新时间', prop: 'updatedAt', minWidth: 120, align: 'center' },
  { label: '操作', prop: 'action', width: 100, fixed: 'right', align: 'center' },
]
const tableConfig = {
  border: true,
  scrollbarAlwaysOn: true,
  class: 'myTable flowQuery-highlight-effect',
}

/** 查看当前行数据。 */
function viewRow(row) {
  console.log(row)
}
<\/script>`
const chartsCode = `<template>
  <BaseEcharts :options="barOptions" />
  <BasePieEcharts :options="pieOptions" />
</template>

<script setup>
import BaseEcharts from '@/components/BaseEcharts/index.vue'
import BasePieEcharts from '@/components/BasePieEcharts/index.vue'

const barOptions = {
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['模板', '签署', '备案', '履约'] },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: [18, 26, 14, 31] }],
}
const pieOptions = {
  tooltip: { trigger: 'item' },
  series: [{
    type: 'pie',
    radius: ['45%', '68%'],
    data: [
      { name: '采购合同', value: 42 },
      { name: '工程合同', value: 31 },
      { name: '服务合同', value: 27 },
    ],
  }],
}
<\/script>`
const reportCode = `<template>
  <BaseRenderTable :options="reportOptions" />
</template>

<script setup>
import BaseRenderTable from '@/components/BaseRenderTable/index.vue'

const reportOptions = [
  {
    type: 'date',
    label: '日报',
    tableConfigUrl: '/api/tender/report/config',
    tableExportUrl: '/api/tender/report/export',
  },
]
<\/script>`

/** 查询表格示例分页数据。 */
function getExamplePage(params) {
  const list = tableData.value.filter((item) => {
    return includesText(item.name, params.name)
      && includesText(item.owner, params.owner)
      && (!params.status || item.status === params.status)
  })
  return createPageResult(list, params)
}

/** 新增一条表格示例数据。 */
function addExampleRow() {
  const index = tableData.value.length + 1
  tableData.value.unshift({
    id: `EX-${String(index).padStart(3, '0')}`,
    name: `新增示例-${index}`,
    owner: '开发人员',
    status: '启用',
    updatedAt: '2026-07-22',
  })
  ElMessage.success('已新增示例数据')
}

/** 查看当前表格示例数据。 */
function viewExampleRow(row) {
  ElMessage.info(`查看：${row.name}`)
}

/** 编辑当前表格示例数据。 */
function editExampleRow(row) {
  ElMessage.info(`编辑：${row.name}`)
}

/** 复制当前表格示例数据。 */
function copyExampleRow(row) {
  ElMessage.success(`已复制：${row.name}`)
}

/** 删除当前表格示例数据。 */
function deleteExampleRow(row) {
  tableData.value = tableData.value.filter((item) => item.id !== row.id)
  ElMessage.success('已删除示例数据')
}
</script>

<style lang="scss" scoped>
.chart-grid {
  display: flex;
  align-items: stretch;
  flex-wrap: wrap;
  margin-right: -16px;
  margin-bottom: -16px;
}

.chart-item {
  width: calc(50% - 16px);
  min-width: 360px;
  height: 320px;
  margin-right: 16px;
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid #e4e7ec;
  box-sizing: border-box;
}

.chart-title {
  color: #475467;
  font-size: 14px;
  line-height: 24px;
}

.chart-item :deep(.base-echarts),
.chart-item :deep(.base-pie-echarts) {
  height: calc(100% - 24px);
}

.report-usage {
  display: flex;
  align-items: center;
  min-height: 88px;
  padding: 0 20px;
  color: #475467;
  background-color: #f7f9fc;
  border: 1px dashed #c9d6e5;
  border-radius: 4px;
  box-sizing: border-box;
}

.report-usage span {
  margin-left: 12px;
}

@media (max-width: 900px) {
  .chart-item {
    width: calc(100% - 16px);
    min-width: 0;
  }
}
</style>
