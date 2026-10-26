import type { Component } from 'vue'

/** 菜单元数据。 */
export interface IMenuMeta {
  title?: string
  icon?: string | Component
  hidden?: boolean
  type?: string
  activeMenu?: string
  disabled?: boolean
  orgCodes?: string[]
  permissions?: string[]
  roles?: string[]
  [key: string]: unknown
}

/** 递归菜单项。 */
export interface IMenuItem {
  path?: string
  url?: string
  menuUrl?: string
  menuName?: string
  meta?: IMenuMeta
  children?: IMenuItem[]
  [key: string]: unknown
}

/** 日、月、年切换项。 */
export interface IMultipleDateOptionItem {
  key: string
  label: string
  type: 'date' | 'month' | 'year'
  active?: boolean
  [key: string]: unknown
}

/** 配置式表单与表格共用的列配置。 */
export interface IBaseTableOrBaseFormColumn {
  label?: string
  prop?: string
  type?: string
  children?: IBaseTableOrBaseFormColumn[]
  data?: Array<{
    label: string
    value: unknown
    [key: string]: unknown
  }>
  dictCode?: string
  span?: number
  hiddenItem?: boolean
  hiddenColumn?: boolean
  search?: boolean
  searchProp?: string
  searchLabel?: string
  searchOrder?: number
  searchValue?: unknown
  defalutValue?: unknown
  tooltip?: string
  helpText?: string
  tableEdit?: boolean
  editPopoverComp?: (data: Record<string, unknown>) => any
  onChange?: (value: unknown, scope: Record<string, unknown>) => void
  [key: string]: any
}

/** 查询表格接口的标准返回结构。 */
export interface IBaseTableResponseData {
  data?: unknown[] | {
    list?: unknown[]
    total?: number
  }
}
