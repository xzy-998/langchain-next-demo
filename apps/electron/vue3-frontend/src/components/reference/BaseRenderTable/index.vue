<template>
  <BasePage>
    <template #bread>
      <BaseButton type="primary" :icon="Download" @click="exportExcel">导出</BaseButton>
    </template>
    <div class="base-render-table">
      <div class="report-toolbar-wrap">
        <div class="report-toolbar">
          <div class="date-filter">
            <BaseMultipleDate v-model="date" v-model:options="dateOptions" />
          </div>
          <div class="toolbar-actions">
            <BaseButton type="default" :icon="Search" @click="reset">重置</BaseButton>
            <BaseButton type="primary" :icon="Refresh" @click="changeSelectType">搜索</BaseButton>
          </div>
        </div>
      </div>
      <div v-loading="loading" class="report-content">
        <div class="report-scroll">
          <div ref="boxRef" />
        </div>
      </div>
    </div>
  </BasePage>

</template>

<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import Sheet from 'xlsx-js-style'
import Handsontable from 'handsontable'
import type { DetailedSettings, Settings as MergeCellsSettings } from 'handsontable/plugins/mergeCells'
import 'handsontable/styles/handsontable.css'
import 'handsontable/styles/ht-theme-main.css'
import dayjs from 'dayjs'
import { Download, Refresh, Search } from '@element-plus/icons-vue'
import BaseButton from '@/components/BaseButton/index.vue'
import BaseMultipleDate from '@/components/BaseMultipleDate/index.vue'
import BasePage from '@/components/BasePage/index.vue'
import { get, post } from '@/api/requer'
import type { IBianOriginData, ICellItem, IProps } from './type'

const props = defineProps<IProps>()


let lists: ICellItem[][] = []
let datas: any[][] = []

const hot = ref<Handsontable | null>(null)
const date = ref(dayjs().subtract(1, 'days').format('YYYY-MM-DD'))
const colArr = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z']
const loading = ref(true)
const curOption = ref({} as IProps['options'][0])
const originTableData = ref({} as IBianOriginData)
const boxRef = ref<HTMLDivElement>()
const dateOptions = ref<Array<IProps['options'][number] & { key: string; active: boolean }>>([])





watch(() => props.options, () => {
  if(!props.options?.length) return
  curOption.value = props.options[0]

  dateOptions.value = props.options.map((v, i) => {
    return {
      ...v,
      label: v.label,
      type: v.type,
      key: v.type,
      active: i == 0
    }
  })

  void getTableConfig()
}, {deep: true, immediate: true})

/** 根据当前日期类型重新加载报表。 */
function changeSelectType(): void {
  const currentDateOption = dateOptions.value.find((item) => item.active)
  if (!currentDateOption) return
  curOption.value = currentDateOption
  loading.value = true
  void getTableConfig()
}

/** 获取报表模板配置并加载变量数据。 */
async function getTableConfig(): Promise<void> {
  try {
    const res = await get<IBianOriginData>(curOption.value.tableConfigUrl)
    originTableData.value = res
    setList()
    if (!hot.value) initRender()
    await getValues()
  } catch {
    loading.value = false
  }
}

/** 把扁平单元格配置转换为二维行列结构。 */
function setList(): void {
  const originCells = structuredClone(originTableData.value?.table?.cellList || [])
  const arr: ICellItem[][] = []
  const maxRow = originTableData.value?.table?.rowHeights?.length || 0
  for (let i = 0; i < maxRow; i++) {
    arr.push(originCells.filter(v => v.row == i).sort((a, b) => a.col - b.col))
  }
  lists = arr
  setDatas()
}
/** 生成 Handsontable 使用的二维展示数据。 */
function setDatas(): void {
  const arr: any[][] = []
  lists.forEach((row) => {
    let temp:any[] = []
    row.forEach(item => {
      temp.push(item.props?.value ?? item.props?.text ?? '')
    })
    arr.push(temp)
  })
  datas = arr
  if(boxRef.value){
    hot.value?.destroy()
    hot.value = null
    boxRef.value.innerHTML = ''
    initRender()
  }
}

/** 导出当前报表为带基础样式的 Excel 文件。 */
function exportExcel(): void {
  const tableDom = boxRef.value?.querySelector('table')
  if (!tableDom || !originTableData.value.table) return
  const exportTable = tableDom.cloneNode(true) as HTMLTableElement
  exportTable.querySelectorAll<HTMLTableCellElement>('td.htDimmed').forEach((cell) => {
    if (cell.style.display === 'none') cell.remove()
  })

  const sheet = Sheet.utils.table_to_sheet(exportTable)
  const book = Sheet.utils.book_new()
  sheet['!cols'] = originTableData.value.table.colWidths.map((width) => ({ wpx: width }))
  sheet['!rows'] = originTableData.value.table.rowHeights.map((height) => ({ hpx: height }))

  lists.forEach((row, rowIndex) => {
    row.forEach((item, index) => {
      const cell = Sheet.utils.encode_cell({ c: index, r: rowIndex })
      if (!sheet[cell]) return
      const styleMap: Record<string, string> = {}
      item.styleStr?.split(';').forEach((styleItem) => {
        const [key, value] = styleItem.split(':')
        if (key && value) styleMap[key] = value
      })
      sheet[cell].s = {
        font: {
          bold: (styleMap['font-weight'] || item.style?.fontWeight) === 'bold',
          sz: item.style?.fontSize || '14px',
        },
        alignment: {
          vertical: 'center',
          horizontal: styleMap['text-align'] || item.style?.textAlign,
        },
      }
    })
  })

  Sheet.utils.book_append_sheet(book, sheet, 'sheet1')
  const workbook = Sheet.write(book, { bookType: 'xlsx', bookSST: true, type: 'array' })
  const blobUrl = URL.createObjectURL(new Blob([workbook], { type: 'application/octet-stream' }))
  const link = document.createElement('a')
  link.href = blobUrl
  link.download = `报表-${originTableData.value.name}.xlsx`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(blobUrl)
}

/** 恢复默认日期类型并重新加载报表。 */
function reset(): void {
  date.value = dayjs().subtract(1, 'days').format('YYYY-MM-DD')
  dateOptions.value = dateOptions.value.map((item, index) => {
    return { ...item, active: index === 0 }
  })
  changeSelectType()
}

/** 查询报表变量、计算公式并刷新单元格。 */
async function getValues(): Promise<void> {
  loading.value = true
  const fieldArr: any[] = []
  originTableData.value.table.cellList.forEach((item) => {
    if (item.props?.model && item.props.node && item.props.cellType === 'variable') {
      const field = {
        id: item.props.node.id,
        row: item.row,
        col: item.col,
        modelId: item.props.model.id,
        fields: [item.props.variable],
        where: getCurrentPeriodWhere(),
      }
      if (item.props.outTime) {
        const periodParts = item.props.outTime.split('-')
        const direction = periodParts[0]
        let offset = direction === 'this' ? 0 : Number(periodParts[1])
        if (direction === 'after') offset = -offset
        let newDate = ''

        if (periodParts[2] === 'days') {
          newDate = dayjs(date.value).subtract(offset, 'days').format('YYYY-MM-DD')
          const startTime = item.props.startTime?.split('-').find((value) => /\d+:\d+:\d+/.test(value)) || '00:00:00'
          const endTime = item.props.endTime?.split('-').find((value) => /\d+:\d+:\d+/.test(value)) || '23:59:59'
          field.where = [
            `time>='${new Date(`${newDate} ${startTime}`).toISOString()}'`,
            `time<'${new Date(`${newDate} ${endTime}`).toISOString()}'`
          ]
        }

        if (periodParts[2] === 'months') {
          newDate = dayjs(date.value).subtract(offset, 'months').format('YYYY-MM')
          const startTimeParts = item.props.startTime?.split('-') || []
          const endTimeParts = item.props.endTime?.split('-') || []
          const maxDays = dayjs(newDate).endOf('month').get('D')
          const startDay = Math.min(Number(startTimeParts[1] || 1), maxDays).toString().padStart(2, '0')
          const endDay = Math.min(Number(endTimeParts[1] || 31), maxDays).toString().padStart(2, '0')
          field.where = [
            `time>='${new Date(`${newDate}-${startDay} ${startTimeParts[2] || '00:00:00'}`).toISOString()}'`,
            `time<'${new Date(`${newDate}-${endDay} ${endTimeParts[2] || '23:59:59'}`).toISOString()}'`
          ]
        }
      }
      fieldArr.push(field)
    }
  })
  try {
    const res = await post<any>('/edtp/rest/core/data/query', fieldArr)
    const values = res?.results || []
    fieldArr.forEach((item, index) => {
      if (item.row === undefined || item.col === undefined || !lists[item.row]?.[item.col]) return
      if (!lists[item.row][item.col].props) {
        lists[item.row][item.col].props = {}
      }
      lists[item.row][item.col].props!.value = values[index]?.series?.[0]?.values?.[0]?.[1] ?? null
      if(lists[item.row][item.col].props!.value) {
        lists[item.row][item.col].props!.value = trimZero(Number(lists[item.row][item.col].props!.value).toFixed(4))
      }
    })
    lists.forEach((row) => {
      row.forEach((cell) => {
        if (cell.props?.cellType === 'variable') {
          if (!Number.isNaN(Number(cell.props.value)) && cell.props.value != null && cell.props.value !== '') {
            if (cell.props.bitNum !== '' && cell.props.bitNum !== undefined) {
              cell.props.value = Number(cell.props.value).toFixed(Number(cell.props.bitNum))
            }
          }
        }
        if (cell.props?.cellType === 'computeCell' && cell.props.formula) {
          const value = getFormulaData(cell.props.formula)
          if (!Number.isNaN(Number(value)) && cell.props.bitNum !== undefined) {
            cell.props.value = Number(value).toFixed(Number(cell.props.bitNum))
          } else {
            cell.props.value = value
          }
        }
      })
    })
    hot.value?.render()
    loading.value = false
  } catch {
    loading.value = false
  }
}

/** 根据日报、月报或年报类型生成完整周期的查询范围。 */
function getCurrentPeriodWhere(): string[] {
  const unitMap: Record<IProps['options'][number]['type'], 'day' | 'month' | 'year'> = {
    date: 'day',
    month: 'month',
    year: 'year',
  }
  const unit = unitMap[curOption.value.type]
  const startTime = dayjs(date.value).startOf(unit)
  const endTime = startTime.add(1, unit)
  return [
    `time>='${startTime.toDate().toISOString()}'`,
    `time<'${endTime.toDate().toISOString()}'`,
  ]
}

/** 初始化只读 Handsontable 报表。 */
function initRender(): void {
  if (!boxRef.value || !originTableData.value.table) return
  hot.value = new Handsontable(boxRef.value, {
    licenseKey: 'non-commercial-and-evaluation',
    readOnly: true,
    data: datas,
    colWidths: originTableData.value.table.colWidths,
    rowHeights: originTableData.value.table.rowHeights.map(() => 41),
    rowHeaders: false,
    colHeaders: false,
    contextMenu: false,
    manualColumnResize: true,
    manualRowResize: true,
    stretchH: 'all',
    height: 'auto',
    width: '100%',
    mergeCells: normalizeMergeCells(originTableData.value.table.mergeCells),
    /** 为每个单元格提供自定义渲染规则。 */
    cells(_row: number, _column: number, _prop: string | number) {
      return {
        /** 应用模板样式并渲染单元格文本。 */
        renderer: function(
          _instance: Handsontable.Core,
          td: HTMLTableCellElement,
          _row: number,
          _col: number,
          _prop: string | number,
          _value: any,
          _cellProperties: Handsontable.CellProperties,
        ) {
          // @ts-ignore
          Handsontable.renderers.TextRenderer.apply(this, [...arguments])
          const target = lists[_row][_col]

          if (target) {
            const styleStr = target.styleStr || ''
            Object.assign(td.style, target.style || {})
            styleStr.split(';').forEach((styleItem) => {
              const [property, propertyValue] = styleItem.split(':')
              if (!property || !propertyValue) return
              td.style.setProperty(property, property === 'line-height' ? '40px' : propertyValue)
            })
          }

          const dom = document.createElement('div')
          dom.textContent = String(target?.props?.value ?? target?.props?.text ?? '')
          if (target?.props?.cellType === 'time') {
            dom.textContent = dayjs(date.value).format(target.props.format || 'YYYY-MM-DD')
          }
          dom.style.overflow = 'hidden'
          dom.style.whiteSpace = 'nowrap'
          td.innerHTML = ''
          td.appendChild(dom)

          return td
        },
      }
    },
  })
}

/** 去除数值末尾无意义的零。 */
function trimZero(num: any): any {
  if (Number.isNaN(Number(num)) || num === '') return num
  num = Number(num)
  return num % 1 === 0 ? num : num.toString().replace(/\.?0*$/, '')
}

/** 将后端分组的合并单元格配置转换为 Handsontable 17 支持的单组配置。 */
function normalizeMergeCells(settings: DetailedSettings[]): MergeCellsSettings {
  if (!settings.length) return []
  if (settings.length === 1) return settings[0]
  return {
    virtualized: settings.some((item) => item.virtualized),
    cells: settings.flatMap((item) => item.cells),
  }
}

/** 根据 A1 格式位置获取对应单元格。 */
function getItem(position: string): ICellItem | undefined {
  if(!position) return
  const positionList = position.split('')
  const column = positionList.splice(0, 1).join('')
  const row = positionList.join('')
  const columnIndex = colArr.indexOf(column)
  const rowIndex = parseInt(row) - 1
  return lists[rowIndex]?.[columnIndex]
}

const sumReg = /SUM\(([A-Z]+[1-9][0-9]*):([A-Z]+[1-9][0-9]*)\)/g

/** 计算 SUM(B35:B41) 形式的同一行或同一列求和。 */
function calcSum(formula: string): string {
  const match = formula.match(/SUM\(([A-Z]+[1-9][0-9]*):([A-Z]+[1-9][0-9]*)\)/)
  if (!match) return '0'
  const firstPosition = match[1].split('')
  const secondPosition = match[2].split('')
  const firstColumnIndex = colArr.indexOf(firstPosition.splice(0, 1).join(''))
  const firstRowIndex = parseInt(firstPosition.join('')) - 1
  const secondColumnIndex = colArr.indexOf(secondPosition.splice(0, 1).join(''))
  const secondRowIndex = parseInt(secondPosition.join('')) - 1
  let val = 0
  if (firstColumnIndex === secondColumnIndex) {
    for (let index = firstRowIndex; index <= secondRowIndex; index += 1) {
      val += Number(lists[index]?.[firstColumnIndex]?.props?.value || 0)
    }
  } else {
    for (let index = firstColumnIndex; index <= secondColumnIndex; index += 1) {
      val += Number(lists[firstRowIndex]?.[index]?.props?.value || 0)
    }
  }
  return String(val)
}

/** 解析单元格引用与 SUM 后计算公式结果。 */
function getFormulaData(formula: string): string | number {
  formula = formula.replace(sumReg, item => {
    return calcSum(item)
  })

  const expression = formula.replace(/[A-Z]\d+/g, item => {
    const cell = getItem(item)
    return String(cell?.props?.value || 0)
  })
  return trimZero(calculateExpression(expression))
}

/** 使用递归下降解析器计算仅包含四则运算的表达式。 */
function calculateExpression(expression: string): number | string {
  const tokens = expression.match(/\d+(?:\.\d+)?|[()+\-*/]/g) || []
  if (!tokens.length || tokens.join('') !== expression.replace(/\s/g, '')) return ''
  let tokenIndex = 0

  /** 解析加法和减法。 */
  function parseExpression(): number {
    let result = parseTerm()
    while (tokens[tokenIndex] === '+' || tokens[tokenIndex] === '-') {
      const operator = tokens[tokenIndex]
      tokenIndex += 1
      const value = parseTerm()
      result = operator === '+' ? result + value : result - value
    }
    return result
  }

  /** 解析乘法和除法。 */
  function parseTerm(): number {
    let result = parseFactor()
    while (tokens[tokenIndex] === '*' || tokens[tokenIndex] === '/') {
      const operator = tokens[tokenIndex]
      tokenIndex += 1
      const value = parseFactor()
      result = operator === '*' ? result * value : result / value
    }
    return result
  }

  /** 解析数值、括号和一元正负号。 */
  function parseFactor(): number {
    const token = tokens[tokenIndex]
    if (token === '+' || token === '-') {
      tokenIndex += 1
      const value = parseFactor()
      return token === '-' ? -value : value
    }
    if (token === '(') {
      tokenIndex += 1
      const value = parseExpression()
      if (tokens[tokenIndex] !== ')') throw new Error('公式括号不完整')
      tokenIndex += 1
      return value
    }
    tokenIndex += 1
    const value = Number(token)
    if (!Number.isFinite(value)) throw new Error('公式包含无效数值')
    return value
  }

  try {
    const result = parseExpression()
    return tokenIndex === tokens.length && Number.isFinite(result) ? result : ''
  } catch {
    return ''
  }
}

/** 销毁报表实例并释放 DOM 事件。 */
function destroyTable(): void {
  hot.value?.destroy()
  hot.value = null
}

onBeforeUnmount(destroyTable)
</script>

<style lang="scss">
.base-render-table {
  .handsontable th,
  .handsontable td {
    box-sizing: border-box;
    color: unset !important;
  }

  .htBorders {
    display: none !important;
  }

  .htDimmed {
    vertical-align: middle !important;
    text-align: center;
  }
}
</style>

<style lang="scss" scoped>
.base-render-table {
  box-sizing: border-box;
}

.report-toolbar-wrap {
  position: sticky;
  top: 0;
  left: 0;
  z-index: 20;
  width: 100%;
}

.report-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background: #fff;
}

.date-filter {
  width: 300px;
  font-size: 14px;
}

.toolbar-actions {
  display: flex;
  align-items: center;
}

.toolbar-actions > * + * {
  margin-left: 8px;
}

.report-content {
  box-sizing: border-box;
  min-height: 100px;
  padding: 0 12px 12px;
  overflow: auto;
  background: #fff;
}

.report-scroll {
  box-sizing: border-box;
  padding: 0 8px;
  overflow: auto;
}

:deep(.base-content) {
  padding: 0;
}
</style>
