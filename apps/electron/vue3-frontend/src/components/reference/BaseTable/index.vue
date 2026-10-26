<template>
  <component :is="rootTable" />
</template>

<script setup lang="tsx">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue'
import { ArrowDown, ArrowUp, Edit, Search } from '@element-plus/icons-vue'
import { ElIcon, ElMessage, ElPopover, type TableProps } from 'element-plus'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseForm from '@/components/BaseForm/index.vue'
import BasePagination from '@/components/BasePagination/index.vue'
import BaseSelect from '@/components/BaseSelect/index.vue'
import BaseUser from '@/components/BaseUser/index.vue'
import BaseUserList from '@/components/BaseUserList/index.vue'
import type { IBaseTableOrBaseFormColumn, IBaseTableResponseData } from '@/components/types'

interface IProps {
  data?: any[]
  api?: (params: Record<string, any>) => Promise<IBaseTableResponseData>
  columns: IBaseTableOrBaseFormColumn[]
  tableConfig?: Partial<Omit<TableProps<any>, 'data'>>
  searchRowNum?: number
  /** 搜索字段超过该数量时启用展开和收起，设置为 0 时不启用。 */
  searchCollapseCount?: number
  showPage?: boolean
  pageSize?: number
  showResetBtn?: boolean
  paginationLayout?: string
  immediate?: boolean
}

const props = withDefaults(defineProps<IProps>(), {
  data: () => [],
  searchRowNum: 4,
  searchCollapseCount: 6,
  showPage: true,
  pageSize: 10,
  showResetBtn: true,
  paginationLayout: 'total, prev, pager, next, sizes',
  immediate: true,
})

const emits = defineEmits<{
  (event: 'rowClick', row: Record<string, any>): void
  (event: 'headerClick', column: Record<string, any>): void
  (event: 'selectionChange', rows: Record<string, any>[]): void
  (event: 'reset'): void
}>()

const tableData = ref<any[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(props.pageSize)
const searchParams = ref<Record<string, any>>({})
const loading = ref(false)
const searchExpanded = ref(false)
const tableMaxHeight = ref(0)
const baseTableRef = ref<HTMLDivElement>()
const tablePanelRef = ref<HTMLDivElement>()
const slots = useSlots()
let tableResizeObserver: ResizeObserver | undefined

/** 获取排序后的全部可见搜索字段。 */
const allSearchColumns = computed<IBaseTableOrBaseFormColumn[]>(() => {
  return props.columns
    .filter((item) => item.search && !item.hiddenItem)
    .map((item) => ({
      ...item,
      prop: item.searchProp || item.prop,
      label: item.searchLabel || item.label,
    }))
    .sort((left, right) => Number(left.searchOrder || 0) - Number(right.searchOrder || 0))
})

/** 判断当前搜索字段数量是否超过配置的折叠阈值。 */
const searchCanCollapse = computed(() => {
  const collapseCount = Math.max(Math.floor(props.searchCollapseCount), 0)
  return collapseCount > 0 && allSearchColumns.value.length > collapseCount
})

/** 根据展开状态获取当前需要展示的搜索字段。 */
const visibleSearchColumns = computed<IBaseTableOrBaseFormColumn[]>(() => {
  if (!searchCanCollapse.value || searchExpanded.value) return allSearchColumns.value
  return allSearchColumns.value.slice(0, props.searchCollapseCount)
})

/** 生成搜索区字段，先补齐空白列并把查询按钮固定在最后一列。 */
const searchColumns = computed<IBaseTableOrBaseFormColumn[]>(() => {
  const rows = [...visibleSearchColumns.value]

  if (!rows.length) return rows
  const remainder = rows.length % props.searchRowNum
  const emptyCount = (props.searchRowNum - remainder - 1 + props.searchRowNum) % props.searchRowNum
  for (let index = 0; index < emptyCount; index += 1) rows.push({ prop: '', label: '' })
  rows.push({ prop: 'searchBtn', label: '' })
  return rows
})

/** 合并表格配置，未指定高度时使用当前屏幕剩余可用高度。 */
const resolvedTableConfig = computed<Partial<Omit<TableProps<any>, 'data'>>>(() => {
  const config = { ...props.tableConfig }
  if (config.height === undefined && config.maxHeight === undefined && tableMaxHeight.value > 0) {
    config.maxHeight = tableMaxHeight.value
  }
  return config
})

/** 初始化搜索默认值并按配置加载表格数据。 */
function initializeTable(): void {
  setDefaultValue(props.columns)
  if (props.immediate) void setData()
}

/** 递归写入列配置中的搜索默认值。 */
function setDefaultValue(list: IBaseTableOrBaseFormColumn[]): void {
  list.forEach((item) => {
    if (item.search && item.defalutValue !== undefined) {
      const key = item.searchProp || item.prop
      if (key) searchParams.value[key] = item.defalutValue
    }
    if (item.children?.length) setDefaultValue(item.children)
  })
}

/** 渲染查询区、表格和分页区域。 */
function rootTable() {
  return (
    <div ref={baseTableRef} class="base-table">
      {renderSearch()}
      <div ref={tablePanelRef} class="table-panel">
        {renderOperationButtons()}
        <el-table
          v-loading={loading.value}
          data={tableData.value}
          {...resolvedTableConfig.value as any}
          onRowClick={handleRowClick}
          onHeaderClick={handleHeaderClick}
          onSelectionChange={handleSelectionChange}
          v-slots={slots.empty ? { empty: () => slots.empty?.() } : {}}
        >
          {props.columns.map((item) => renderTableColumn(item))}
        </el-table>
        {renderPagination()}
      </div>
    </div>
  )
}

/** 转发行点击事件。 */
function handleRowClick(row: Record<string, any>): void {
  emits('rowClick', row)
}

/** 转发表格多选变化事件。 */
function handleSelectionChange(rows: Record<string, any>[]): void {
  emits('selectionChange', rows)
}

/** 转发表头点击事件。 */
function handleHeaderClick(column: Record<string, any>): void {
  emits('headerClick', column)
}

/** 渲染配置式搜索表单。 */
function renderSearch() {
  if (!searchColumns.value.length) return null
  const searchSlots = createSearchSlots()
  return (
    <el-form
      model={searchParams.value}
      label-width="120px"
      class="myBox searchBox table-search formBox"
      onSubmit={(event: Event) => event.preventDefault()}
    >
      <BaseForm
        columns={searchColumns.value}
        data={searchParams.value}
        row-num={props.searchRowNum}
        v-slots={{
          searchBtn: () => (
            <el-form-item label=" ">
              {renderSearchButtons()}
            </el-form-item>
          ),
          ...searchSlots,
        }}
      />
      {renderSearchCollapseToggle()}
    </el-form>
  )
}

/** 把 searchXxx 插槽转换为对应搜索字段插槽。 */
function createSearchSlots(): Record<string, (scope: Record<string, any>) => unknown> {
  const searchSlots: Record<string, (scope: Record<string, any>) => unknown> = {}
  Object.keys(slots).forEach((key) => {
    if (!/^search[A-Z]/.test(key)) return
    const slotKey = key.replace(/^search/, '')
    const fieldKey = slotKey.charAt(0).toLowerCase() + slotKey.slice(1)
    const targetColumn = searchColumns.value.find((item) => (item.searchProp || item.prop) === fieldKey) || {}
    const { children: _children, dictCode: _dictCode, ...formItemProps } = targetColumn
    searchSlots[fieldKey] = (scope) => (
      <el-form-item {...formItemProps}>
        {slots[key]?.(scope)}
      </el-form-item>
    )
  })
  return searchSlots
}

/** 渲染搜索和重置按钮。 */
function renderSearchButtons() {
  return (
    <div class="search-actions">
      <BaseButton loading={loading.value} type="primary" icon={Search} onClick={refresh}>查询</BaseButton>
      {props.showResetBtn ? (
        <BaseButton loading={loading.value} type="default" onClick={reset}>重置</BaseButton>
      ) : null}
    </div>
  )
}

/** 切换搜索区域的展开与收起状态。 */
function toggleSearchExpanded(): void {
  searchExpanded.value = !searchExpanded.value
}

/** 在搜索区域底边中央渲染展开或收起图标。 */
function renderSearchCollapseToggle() {
  if (!searchCanCollapse.value) return null
  const label = searchExpanded.value ? '收起查询条件' : '展开查询条件'
  return (
    <div class="search-collapse-toggle-wrap">
      <button
        type="button"
        class="search-collapse-toggle"
        aria-label={label}
        onClick={toggleSearchExpanded}
      >
        <ElIcon size="15">
          {searchExpanded.value ? <ArrowUp /> : <ArrowDown />}
        </ElIcon>
      </button>
    </div>
  )
}

/** 渲染表格上方的业务操作插槽。 */
function renderOperationButtons() {
  if (!slots.btns) return null
  return <div class="operation-buttons">{slots.btns(searchParams.value)}</div>
}

/** 渲染分页组件。 */
function renderPagination() {
  if (!props.showPage) return null
  return (
    <div class="table-pagination">
      <BasePagination
        total={total.value}
        layout={props.paginationLayout}
        v-model:pageNum={pageNum.value}
        v-model:pageSize={pageSize.value}
        onChange={setData}
      />
    </div>
  )
}

/** 递归渲染普通列、分组列和自定义插槽列。 */
function renderTableColumn(item: IBaseTableOrBaseFormColumn) {
  if (item.hiddenColumn) return null
  const columnSlots: Record<string, (scope: Record<string, any>) => unknown> = {}
  if (item.prop && slots[item.prop]) {
    const propName = item.prop
    columnSlots.default = (scope) => slots[propName]?.(scope)
  }
  if (item.prop && item.tableEdit) {
    columnSlots.default = (scope) => renderEditColumn(item, scope)
  }

  const columnProps = {
    ...item,
    showOverflowTooltip: item.prop === 'action' ? false : (item.showOverflowTooltip ?? true),
    className: item.prop === 'action'
      ? ['base-table-action-column', item.className].filter(Boolean).join(' ')
      : item.className,
    prop: item.dictCode ? `${item.prop}Text` : item.prop,
  }
  delete columnProps.children
  delete columnProps.data
  delete columnProps.dictCode
  delete columnProps.search
  delete columnProps.searchProp
  delete columnProps.searchLabel
  delete columnProps.searchOrder
  delete columnProps.searchValue
  delete columnProps.defalutValue
  delete columnProps.hiddenItem
  delete columnProps.hiddenColumn
  delete columnProps.tooltip
  delete columnProps.tableEdit
  delete columnProps.editPopoverComp
  delete columnProps.onChange
  if (!['selection', 'index', 'expand'].includes(String(columnProps.type || ''))) delete columnProps.type

  return (
    <el-table-column {...columnProps} v-slots={columnSlots}>
      {item.children?.map((child) => renderTableColumn(child))}
    </el-table-column>
  )
}

/** 根据列类型渲染行内编辑控件。 */
function renderEditColumn(item: IBaseTableOrBaseFormColumn, scope: Record<string, any>) {
  if (scope.row.tableEdit === false || !item.prop) return null
  const { label: _label, children: _children, onChange = () => undefined, ...controlProps } = item
  const change = (value: unknown) => onChange(value, scope)

  if (item.type === 'input') {
    return <el-input v-model={scope.row[item.prop]} placeholder="请输入" {...controlProps} onChange={change} />
  }
  if (item.type === 'inputNumber') {
    return <el-input-number v-model={scope.row[item.prop]} placeholder="请输入" {...controlProps} onChange={change} />
  }
  if (item.type === 'select') {
    return <BaseSelect v-model={scope.row[item.prop]} {...controlProps as any} onChange={change} />
  }
  if (item.type === 'date') {
    return <el-date-picker v-model={scope.row[item.prop]} value-format="YYYY-MM-DD" {...controlProps} />
  }
  if (item.type === 'daterange') {
    return <el-date-picker v-model={scope.row[item.prop]} type="daterange" value-format="YYYY-MM-DD" {...controlProps} />
  }
  if (item.type === 'datetimerange') {
    return (
      <el-date-picker
        v-model={scope.row[item.prop]}
        type="datetimerange"
        value-format="YYYY-MM-DD HH:mm:ss"
        format="YYYY-MM-DD HH:mm:ss"
        {...controlProps}
      />
    )
  }
  if (item.type === 'time') {
    return <el-time-picker v-model={scope.row[item.prop]} value-format="HH:mm:ss" {...controlProps} />
  }
  if (item.type === 'timerange') {
    return <el-time-picker v-model={scope.row[item.prop]} is-range format="HH:mm" value-format="HH:mm" {...controlProps} />
  }
  if (item.type === 'user') {
    return <BaseUser v-model={scope.row[item.prop]} {...controlProps} />
  }
  if (item.type === 'userList') {
    return <BaseUserList v-model={scope.row[item.prop]} {...controlProps} onChange={change} />
  }

  return renderPopoverEditor(item, scope)
}

/** 渲染使用弹出层承载的自定义行内编辑器。 */
function renderPopoverEditor(item: IBaseTableOrBaseFormColumn, scope: Record<string, any>) {
  if (!item.prop) return null
  const content = scope.row[item.prop] || '-'
  if (!item.editPopoverComp) return <span>{content}</span>
  const visibleKey = `editPopoverVisible_${item.prop}`
  return (
    <div class="editable-cell">
      <span class="editable-value">{content}</span>
      <ElPopover
        persistent={false}
        teleported
        trigger="click"
        v-model:visible={scope.row[visibleKey]}
        placement="right"
        v-slots={{
          reference: () => (
            <ElIcon size="16px" color="#606266" class="edit-icon">
              <Edit />
            </ElIcon>
          ),
        }}
      >
        {item.editPopoverComp({ item, scope })}
      </ElPopover>
    </div>
  )
}

/** 按内容区剩余空间计算表格最大高度，避免列表页产生竖向滚动。 */
function updateTableMaxHeight(): void {
  if (props.tableConfig?.height !== undefined || props.tableConfig?.maxHeight !== undefined) return

  void nextTick(() => {
    const tablePanel = tablePanelRef.value
    const baseTable = baseTableRef.value
    const content = tablePanel?.closest('.platform-content')
    if (!tablePanel || !baseTable || !content) return

    const panelStyle = window.getComputedStyle(tablePanel)
    const pageStyle = baseTable.parentElement ? window.getComputedStyle(baseTable.parentElement) : undefined
    const operationHeight = tablePanel.querySelector<HTMLElement>('.operation-buttons')?.offsetHeight || 0
    const paginationHeight = tablePanel.querySelector<HTMLElement>('.table-pagination')?.offsetHeight || 0
    const panelReservedHeight = Number.parseFloat(panelStyle.paddingTop)
      + Number.parseFloat(panelStyle.paddingBottom)
      + Number.parseFloat(panelStyle.borderTopWidth)
      + Number.parseFloat(panelStyle.borderBottomWidth)
      + operationHeight
      + paginationHeight
    const pageBottomPadding = Number.parseFloat(pageStyle?.paddingBottom || '0')
    const availableHeight = content.getBoundingClientRect().bottom
      - tablePanel.getBoundingClientRect().top
      - pageBottomPadding
      - panelReservedHeight

    tableMaxHeight.value = Math.max(96, Math.floor(availableHeight))
  })
}

/** 监听窗口和查询区域尺寸变化，持续同步表格可用高度。 */
function mountTableHeightObserver(): void {
  window.addEventListener('resize', updateTableMaxHeight)
  void nextTick(() => {
    tableResizeObserver = new ResizeObserver(updateTableMaxHeight)
    baseTableRef.value?.querySelectorAll('.table-search, .operation-buttons, .table-pagination').forEach((item) => {
      tableResizeObserver?.observe(item)
    })
    updateTableMaxHeight()
  })
}

/** 清理表格高度监听，避免组件销毁后继续触发计算。 */
function clearTableHeightObserver(): void {
  window.removeEventListener('resize', updateTableMaxHeight)
  tableResizeObserver?.disconnect()
  tableResizeObserver = undefined
}

/** 根据静态数据或接口加载表格内容。 */
async function setData(): Promise<void> {
  if (!props.api) {
    tableData.value = props.data || []
    total.value = tableData.value.length
    return
  }
  await getList()
}

/** 调用列表接口并处理分页返回结构。 */
async function getList(): Promise<void> {
  if (!props.api) return
  loading.value = true
  const params = { ...searchParams.value }
  if (props.showPage) {
    params.pageNum = pageNum.value
    params.pageSize = pageSize.value
  }

  try {
    const response = await props.api(params)
    if (Array.isArray(response.data)) {
      tableData.value = response.data
      total.value = response.data.length
    } else {
      tableData.value = Array.isArray(response.data?.list) ? response.data.list : []
      total.value = Number(response.data?.total || 0)
    }

    if (props.showPage && !tableData.value.length && pageNum.value > 1) {
      pageNum.value = 1
      await getList()
    }
  } catch {
    tableData.value = []
    total.value = 0
    ElMessage.error('表格数据加载失败')
  } finally {
    loading.value = false
  }
}

/** 清空搜索条件、恢复默认值并重新加载数据。 */
async function reset(): Promise<void> {
  searchParams.value = {}
  pageNum.value = 1
  pageSize.value = props.pageSize
  setDefaultValue(props.columns)
  emits('reset')
  await setData()
}

/** 使用当前搜索条件刷新表格。 */
async function refresh(): Promise<void> {
  await setData()
}

watch(
  () => props.data,
  (value) => {
    if (!props.api) {
      tableData.value = value || []
      total.value = tableData.value.length
    }
  },
  { deep: true },
)

watch(() => props.tableConfig, updateTableMaxHeight, { deep: true })

onMounted(() => {
  initializeTable()
  mountTableHeightObserver()
})
onBeforeUnmount(clearTableHeightObserver)

defineExpose({
  getList,
  reset,
  refresh,
  setDefaultValue,
  searchParams,
  tableData,
})
</script>

<style lang="scss">
@use './style.scss';
</style>

<style lang="scss" scoped>
.search-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.search-actions > * + * {
  margin-left: 8px;
}

.editable-cell {
  display: flex;
  align-items: center;
  min-width: 0;
}

.editable-value {
  width: max-content;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.edit-icon {
  margin-left: 4px;
  flex-shrink: 0;
  cursor: pointer;
  opacity: 0;
}

.editable-cell:hover .edit-icon {
  opacity: 1;
}
</style>
