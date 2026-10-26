const terminalDefaultHeight = 220
const terminalMinimumHeight = 150

// 将拖动结果限制在最小高度和当前工作区全部可用高度之间。
export function getTerminalHeight (value: number, availableHeight: number): number {
  const maximum = Math.max(terminalMinimumHeight, Math.round(availableHeight))
  return Math.min(maximum, Math.max(terminalMinimumHeight, Math.round(value)))
}

// 从本地存储读取终端高度，无效值回退到默认高度。
export function getStoredTerminalHeight (storageValue: string | null, availableHeight: number): number {
  const value = Number(storageValue)
  return getTerminalHeight(Number.isFinite(value) ? value : terminalDefaultHeight, availableHeight)
}

export { terminalDefaultHeight }
