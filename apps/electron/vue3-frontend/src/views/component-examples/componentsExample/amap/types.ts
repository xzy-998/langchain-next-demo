/** 方法表单支持的字段类型枚举。 */
export const fieldTypes = ['text', 'number', 'coordinate', 'coordinates', 'color', 'slider', 'boolean', 'select', 'json'] as const
export type mapFieldType = typeof fieldTypes[number]

/** 方法字段的配置结构。 */
export interface mapMethodField {
  /** 字段键名。 */
  key: string
  /** 字段展示名称。 */
  label: string
  /** 字段编辑器类型。 */
  type: mapFieldType
  /** 字段默认值。 */
  defaultValue?: any
  /** 数字字段最小值。 */
  min?: number
  /** 数字字段最大值。 */
  max?: number
  /** 数字字段步长。 */
  step?: number
  /** 下拉字段选项。 */
  options?: Array<{ label: string; value: any }>
  /** 字段辅助说明。 */
  hint?: string
}

/** 方法执行上下文，提供 SDK 组件实例和资源登记。 */
export interface mapMethodContext {
  /** BaseAmap 实例。 */
  amap?: any
  /** BaseLoca 实例。 */
  loca?: any
  /** BaseAmapUi 实例。 */
  amapUi?: any
  /** 登记方法创建的清理函数。 */
  registerCleanup: (cleanup: () => void | Promise<void>) => void
  /** 将异步事件结果写入演示结果区。 */
  reportResult: (result: any) => void
}

/** 配置驱动的方法定义。 */
export interface mapMethodDefinition {
  /** 方法唯一标识。 */
  key: string
  /** 方法展示名称。 */
  label: string
  /** 方法分类标识。 */
  category: string
  /** 是否作为所属分类默认展示的方法。 */
  defaultMethod?: boolean
  /** 方法字段配置。 */
  fields: mapMethodField[]
  /** 方法默认参数。 */
  defaults: Record<string, any>
  /** 执行方法。 */
  execute: (context: mapMethodContext, values: Record<string, any>) => any | Promise<any>
  /** 清理方法资源。 */
  clear?: (context: mapMethodContext) => void | Promise<void>
  /** 生成 Vue 调用代码。 */
  createCode: (values: Record<string, any>) => string
  /** 格式化 SDK 返回结果。 */
  formatResult?: (result: any) => any
}
