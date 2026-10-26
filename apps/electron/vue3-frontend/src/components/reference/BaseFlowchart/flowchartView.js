const minFlowchartScale = 0.2
const maxFlowchartScale = 3
const flowchartRotateStep = 90

/** 限制流程图缩放比例，避免画布过小或过大影响操作。 */
export function clampFlowchartScale(value, minimumScale = minFlowchartScale) {
  return Math.min(maxFlowchartScale, Math.max(minimumScale, Number(Number(value).toFixed(2))))
}

/** 获取流程图下一次旋转角度，每次顺时针旋转九十度。 */
export function getNextFlowchartRotation(value) {
  return (Number(value || 0) + flowchartRotateStep) % 360
}

/** 根据鼠标滚轮方向获取下一档流程图缩放比例。 */
export function getNextFlowchartWheelScale(currentScale, deltaY, minimumScale = minFlowchartScale) {
  if (!deltaY) return clampFlowchartScale(currentScale, minimumScale)
  const step = deltaY < 0 ? 0.1 : -0.1
  return clampFlowchartScale(Number(currentScale || 0) + step, minimumScale)
}

/** 将原生画布矩阵转换为普通对象，避免响应式代理影响读取。 */
export function getFlowchartMatrixValue(matrix) {
  if (!matrix) return null
  return {
    a: matrix.a,
    b: matrix.b,
    c: matrix.c,
    d: matrix.d,
    e: matrix.e,
    f: matrix.f,
  }
}
