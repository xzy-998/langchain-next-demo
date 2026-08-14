const terminalDefaultHeight = 220
const terminalMinimumHeight = 150
const terminalMaximumRatio = 0.65

// 将拖动结果限制在终端允许的最小值和工作区比例范围内。
export function getTerminalHeight (value: number, availableHeight: number): number {
  const maximum = Math.max(terminalMinimumHeight, Math.floor(availableHeight * terminalMaximumRatio))
  return Math.min(maximum, Math.max(terminalMinimumHeight, Math.round(value)))
}

// 从本地存储读取终端高度，无效值回退到默认高度。
export function getStoredTerminalHeight (storageValue: string | null, availableHeight: number): number {
  const value = Number(storageValue)
  return getTerminalHeight(Number.isFinite(value) ? value : terminalDefaultHeight, availableHeight)
}

export { terminalDefaultHeight }
