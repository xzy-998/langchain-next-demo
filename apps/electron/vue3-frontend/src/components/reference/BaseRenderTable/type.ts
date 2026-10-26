import type { DetailedSettings } from 'handsontable/plugins/mergeCells'

/** 报表日期类型与配置接口。 */
export interface IRenderTableOption {
  type: 'date' | 'month' | 'year'
  label: string
  tableConfigUrl: string
  tableExportUrl: string
}

/** 报表组件属性。 */
export interface IProps {
  options: IRenderTableOption[]
}

/** 后端返回的报表模板。 */
export interface IBianOriginData {
  table: {
    rowHeights: number[]
    colWidths: number[]
    mergeCells: DetailedSettings[]
    rowTypes: string[]
    cellList: ICellItem[]
  }
  name: string
  [key: string]: unknown
}

/** 报表单元格配置。 */
export interface ICellItem {
  row: number
  col: number
  props?: {
    text?: string
    value?: string | number | null
    bitNum?: string
    cellType?: 'cellType' | 'text' | 'computeCell' | 'time' | 'variable'
    format?: string
    formula?: string
    outTime?: string
    startTime?: string
    endTime?: string
    model?: {
      id: string
      name: string
    }
    node?: {
      id: string
      name: string
    }
    showDirection?: string
    showEnum?: boolean
    sortMode?: string
    variable?: string
  }
  styleStr?: string
  style?: {
    backgroundColor?: string
    fontSize?: string
    textAlign?: string
    fontWeight?: string
  }
}
