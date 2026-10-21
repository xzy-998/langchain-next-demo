/** 方法字段类型枚举：分别对应文本、数字、坐标、坐标数组、颜色、滑块、开关、下拉和 JSON。 */
export const fieldTypes = ['text', 'number', 'coordinate', 'coordinates', 'color', 'slider', 'boolean', 'select', 'json']

/** 获取分类默认方法，未显式指定时使用该分类第一个方法。 */
export function getDefaultCategoryMethod(methods, category) {
  return methods.find((method) => method.category === category && method.defaultMethod)
    || methods.find((method) => method.category === category)
}

/** 深拷贝方法默认参数，避免不同示例共享引用。 */
export function cloneMethodValues(values) {
  return JSON.parse(JSON.stringify(values || {}))
}

/** 按当前编辑模式获得方法执行参数。 */
export function parseMethodValues(mode, values, json) {
  return mode === 'json' ? JSON.parse(json) : cloneMethodValues(values)
}

/** 将地图平移到合法的单个经纬度坐标。 */
export function moveMapToCoordinate(amap, position) {
  if (!amap || !Array.isArray(position) || position.length < 2) return false
  const longitude = position[0]
  const latitude = position[1]
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) return false
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) return false
  amap.panTo([longitude, latitude], 300)
  return true
}

/** 校验经纬度字段，避免非法坐标让地图 SDK 静默失效或显示空白。 */
export function validateMethodValues(method, values) {
  const validatePosition = (position, label) => {
    if (!Array.isArray(position) || position.length < 2) throw new Error(`${label}必须是[经度, 纬度]`)
    const longitude = Number(position[0])
    const latitude = Number(position[1])
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new Error(`${label}经度必须在 -180 至 180 之间`)
    }
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      throw new Error(`${label}纬度必须在 -90 至 90 之间`)
    }
  }

  ;(method?.fields || []).forEach((field) => {
    if (field.type === 'coordinate') validatePosition(values[field.key], field.label)
    if (field.type === 'coordinates') {
      const points = values[field.key]
      if (!Array.isArray(points) || points.length < 2) throw new Error(`${field.label}至少需要两个坐标点`)
      points.forEach((point) => validatePosition(point, field.label))
    }
  })
  return values
}

/** 将 SDK 返回值转换为可以放入代码查看器的普通对象。 */
export function formatMethodResult(value, seen = new WeakSet()) {
  if (typeof value === 'function') return '[Function]'
  if (value === null || typeof value !== 'object') return value
  if (seen.has(value)) return '[Circular]'
  seen.add(value)
  if (Array.isArray(value)) return value.map((item) => formatMethodResult(item, seen))
  const result = {}
  Object.keys(value).slice(0, 80).forEach((key) => {
    try {
      result[key] = formatMethodResult(value[key], seen)
    } catch {
      result[key] = '[Unserializable]'
    }
  })
  return result
}

/** 将结果安全格式化成 JSON 文本。 */
export function stringifyMethodResult(value) {
  try {
    return JSON.stringify(formatMethodResult(value), null, 2)
  } catch {
    return JSON.stringify({ error: '结果无法序列化' }, null, 2)
  }
}
