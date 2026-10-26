<template>
  <component :is="rootForm" />
</template>

<script setup lang="tsx">
import { computed, useSlots } from 'vue'
import { QuestionFilled } from '@element-plus/icons-vue'
import BaseRadio from '@/components/BaseRadio/index.vue'
import BaseSelect from '@/components/BaseSelect/index.vue'
import BaseUpload from '@/components/BaseUpload/index.vue'
import BaseUser from '@/components/BaseUser/index.vue'
import BaseUserList from '@/components/BaseUserList/index.vue'
import type { IBaseTableOrBaseFormColumn } from '@/components/types'

interface IProps {
  rowNum?: number
  columns: IBaseTableOrBaseFormColumn[]
  data: Record<string, any>
}

const props = withDefaults(defineProps<IProps>(), {
  rowNum: 2,
})
const slots = useSlots()

/** 根据每行字段数计算 Element Plus 栅格宽度。 */
const columnSpan = computed(() => Math.ceil(24 / props.rowNum))

/** 渲染完整的配置式表单内容。 */
function rootForm() {
  return (
    <el-row gutter={10}>
      {props.columns.map((item) => {
        if (item.hiddenItem) return null
        return (
          <el-col span={item.span ?? columnSpan.value} class="base-form-column">
            {renderFormItem(item)}
          </el-col>
        )
      })}
    </el-row>
  )
}

/** 过滤不应继续传给表单控件的配置字段。 */
function filterColumnKeys(
  item: IBaseTableOrBaseFormColumn,
  ignoreKeys: Array<keyof IBaseTableOrBaseFormColumn>,
): IBaseTableOrBaseFormColumn {
  const result: IBaseTableOrBaseFormColumn = {}
  Object.keys(item).forEach((key) => {
    if (!ignoreKeys.includes(key)) result[key] = item[key]
  })
  return result
}

/** 根据字段类型渲染表单项及其控件。 */
function renderFormItem(column: IBaseTableOrBaseFormColumn) {
  const columnItem: IBaseTableOrBaseFormColumn = {
    placeholder: ['select', 'selectv2'].includes(column.type || '') ? '请选择' : '请输入',
    startPlaceholder: '开始日期',
    endPlaceholder: '结束日期',
    ...column,
  }
  const formItemData = filterColumnKeys(columnItem, ['children', 'label'])
  const customSlot = columnItem.prop ? slots[columnItem.prop] : undefined
  const itemTemplate = customSlot ? customSlot(props.data) : renderControl(formItemData)

  const { prefix: _prefix, ...formItemProps } = columnItem
  return (
    <el-form-item
      {...formItemProps}
      v-slots={columnItem.label ? {
        label: () => (
          <span class="base-form-label">
            {columnItem.label}
            {renderTooltip(columnItem.tooltip)}
            <span>：</span>
          </span>
        ),
      } : undefined}
    >
      {itemTemplate}
      {renderHelpText(columnItem.helpText)}
    </el-form-item>
  )
}

/** 渲染控件下方的字段说明。 */
function renderHelpText(helpText?: string) {
  if (!helpText) return null
  return <div class="base-form-help-text">{helpText}</div>
}

/** 按配置类型选择对应的表单控件。 */
function renderControl(columnItem: IBaseTableOrBaseFormColumn) {
  if (['input', 'text', 'password'].includes(columnItem.type || '')) return renderInput(columnItem)
  if (columnItem.type === 'textarea') return renderTextarea(columnItem)
  if (columnItem.type === 'select') return renderSelect(columnItem)
  if (columnItem.type === 'selectv2') return renderSelectV2(columnItem)
  if (columnItem.type === 'cascader') return renderCascader(columnItem)
  if (['date', 'year', 'month', 'daterange', 'datetimerange', 'datetime'].includes(columnItem.type || '')) {
    return renderDate(columnItem)
  }
  if (columnItem.type === 'datePair') return renderDatePair(columnItem)
  if (columnItem.type === 'radio') return renderRadio(columnItem)
  if (columnItem.type === 'inputNumber') return renderInputNumber(columnItem)
  if (columnItem.type === 'switch') return renderSwitch(columnItem)
  if (columnItem.type === 'user') return renderUser(columnItem)
  if (columnItem.type === 'userList') return renderUserList(columnItem)
  if (columnItem.type === 'upload') return renderUpload(columnItem)
  return null
}

/** 渲染字段说明提示。 */
function renderTooltip(tooltip?: string) {
  if (!tooltip) return null
  return (
    <el-tooltip content={tooltip}>
      <el-icon class="base-form-tooltip" color="#909399">
        <QuestionFilled />
      </el-icon>
    </el-tooltip>
  )
}

/** 获取字段实际绑定的数据键。 */
function getBindProp(columnItem: IBaseTableOrBaseFormColumn): string {
  return columnItem.searchProp || columnItem.prop || ''
}

/** 渲染单行输入框。 */
function renderInput(columnItem: IBaseTableOrBaseFormColumn) {
  const inputSlots: Record<string, () => unknown> = {}
  if (columnItem.prefix) inputSlots.prefix = () => columnItem.prefix
  if (columnItem.suffix) inputSlots.suffix = () => columnItem.suffix
  if (columnItem.prepend) inputSlots.prepend = () => columnItem.prepend
  if (columnItem.append) inputSlots.append = () => columnItem.append

  const { prefix, suffix, prepend, append, ...controlProps } = columnItem
  void prefix
  void suffix
  void prepend
  void append
  if (controlProps.type === 'input') controlProps.type = 'text'
  return (
    <el-input
      v-model_trim={props.data[getBindProp(columnItem)]}
      maxlength={255}
      {...controlProps}
      v-slots={inputSlots}
    />
  )
}

/** 渲染多行文本框。 */
function renderTextarea(columnItem: IBaseTableOrBaseFormColumn) {
  return (
    <el-input
      v-model={props.data[getBindProp(columnItem)]}
      show-word-limit
      maxlength={255}
      {...columnItem}
    />
  )
}

/** 渲染普通下拉选择。 */
function renderSelect(columnItem: IBaseTableOrBaseFormColumn) {
  return <BaseSelect v-model={props.data[getBindProp(columnItem)]} {...columnItem as any} />
}

/** 渲染虚拟列表下拉选择。 */
function renderSelectV2(columnItem: IBaseTableOrBaseFormColumn) {
  return <BaseSelect v-model={props.data[getBindProp(columnItem)]} virtual {...columnItem as any} />
}

/** 渲染级联选择。 */
function renderCascader(columnItem: IBaseTableOrBaseFormColumn) {
  return <el-cascader v-model={props.data[getBindProp(columnItem)]} class="base-form-control" {...columnItem} />
}

/** 渲染日期或日期范围选择。 */
function renderDate(columnItem: IBaseTableOrBaseFormColumn) {
  return (
    <el-date-picker
      v-model={props.data[getBindProp(columnItem)]}
      class="base-form-control"
      clearable={false}
      format="YYYY-MM-DD"
      value-format="YYYY-MM-DD"
      {...columnItem}
    />
  )
}

/** 渲染分别绑定开始和结束字段的日期区间。 */
function renderDatePair(columnItem: IBaseTableOrBaseFormColumn) {
  const startProp = String(columnItem.startProp || '')
  const endProp = String(columnItem.endProp || '')
  return (
    <div class="base-form-date-pair">
      <el-date-picker
        v-model={props.data[startProp]}
        class="base-form-control"
        type="date"
        placeholder={columnItem.startPlaceholder || '开始日期'}
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
      />
      <span class="base-form-date-pair__separator">至</span>
      <el-date-picker
        v-model={props.data[endProp]}
        class="base-form-control"
        type="date"
        placeholder={columnItem.endPlaceholder || '结束日期'}
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
      />
    </div>
  )
}

/** 渲染单选组。 */
function renderRadio(columnItem: IBaseTableOrBaseFormColumn) {
  return <BaseRadio v-model={props.data[getBindProp(columnItem)]} {...columnItem as any} />
}

/** 渲染数字输入框。 */
function renderInputNumber(columnItem: IBaseTableOrBaseFormColumn) {
  return (
    <el-input-number
      v-model={props.data[getBindProp(columnItem)]}
      class="base-form-control"
      controls={false}
      {...columnItem}
    />
  )
}

/** 渲染开关。 */
function renderSwitch(columnItem: IBaseTableOrBaseFormColumn) {
  return <el-switch v-model={props.data[getBindProp(columnItem)]} {...columnItem} />
}

/** 渲染单个人员选择。 */
function renderUser(columnItem: IBaseTableOrBaseFormColumn) {
  return <BaseUser v-model={props.data[getBindProp(columnItem)]} {...columnItem} />
}

/** 渲染人员下拉选择。 */
function renderUserList(columnItem: IBaseTableOrBaseFormColumn) {
  return <BaseUserList v-model={props.data[getBindProp(columnItem)]} {...columnItem as any} />
}

/** 渲染附件上传。 */
function renderUpload(columnItem: IBaseTableOrBaseFormColumn) {
  const uploadProps = filterColumnKeys(columnItem, [
    'label',
    'prop',
    'searchProp',
    'type',
    'span',
    'placeholder',
    'startPlaceholder',
    'endPlaceholder',
    'helpText',
  ])
  return <BaseUpload v-model={props.data[getBindProp(columnItem)]} {...uploadProps} />
}
</script>

<style lang="scss" scoped>
.base-form-column {
  min-height: 50px;
}

.base-form-label {
  display: inline-flex;
  align-items: center;
}

.base-form-tooltip {
  margin-left: 4px;
}

.base-form-control {
  width: 100%;
}

.base-form-help-text {
  width: 100%;
  margin-top: 4px;
  color: #909399;
  font-size: 12px;
  line-height: 18px;
}

.base-form-date-pair {
  display: flex;
  align-items: center;
  width: 100%;
}

.base-form-date-pair__separator {
  flex: none;
  margin: 0 10px;
}

</style>

<style lang="scss">
/* 平板端将配置表单收敛为两列，避免标签和控件被过度压缩。 */
@media (max-width: 1023px) {
  .base-form-column {
    flex: 0 0 50% !important;
    max-width: 50% !important;
  }
}

/* 手机端切换为单列，并将标签放到控件上方。 */
@media (max-width: 767px) {
  .base-form-column {
    flex: 0 0 100% !important;
    max-width: 100% !important;
  }

  .base-form-column .el-form-item {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    margin-bottom: 16px;
  }

  .base-form-column .el-form-item__label {
    justify-content: flex-start;
    width: 100% !important;
    height: auto;
    margin-bottom: 6px;
    padding: 0;
    line-height: 22px;
    text-align: left;
  }

  .base-form-column .el-form-item__content {
    width: 100%;
    min-width: 0;
    margin-left: 0 !important;
    line-height: normal;
  }

  .base-form-column .el-form-item__content > * {
    max-width: 100%;
  }

  .base-form-date-pair {
    align-items: stretch;
    flex-wrap: wrap;
  }

  .base-form-date-pair .base-form-control {
    flex: 1 1 130px;
    min-width: 0;
  }

  .base-form-date-pair__separator {
    margin: 0 8px;
    line-height: 32px;
  }
}
</style>
