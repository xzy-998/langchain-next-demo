// 控制无边框窗口的首次显示，避免安装包启动时先露出空白再闪到正式页面。
const WORKBENCH_WINDOW_BACKGROUND = '#edf2f7'
const BUSINESS_WINDOW_BACKGROUND = '#4d94f0'
const DEFAULT_REVEAL_TIMEOUT_MS = 3500

function isUsableWindow (window) {
  return Boolean(window && typeof window.isDestroyed === 'function' && !window.isDestroyed())
}

// 首次显示只 show/focus，不切换置顶，避免 Windows 无边框窗口闪白。
function showWindowWithoutFlash (window, options = {}) {
  if (!isUsableWindow(window)) return false
  if (typeof window.isMinimized === 'function' && window.isMinimized()) window.restore()
  if (typeof window.show === 'function') window.show()
  if (options.stealFocus !== false) {
    if (typeof window.moveTop === 'function') window.moveTop()
    if (typeof window.focus === 'function') window.focus()
  }
  return true
}

// 已有窗口重新到前台：瞬时置顶后立刻取消，避免 500ms 置顶造成二次闪白。
function restoreVisibleWindow (window) {
  if (!showWindowWithoutFlash(window, { stealFocus: true })) return false
  if (typeof window.setAlwaysOnTop === 'function') {
    window.setAlwaysOnTop(true)
    window.setAlwaysOnTop(false)
  }
  return true
}

function createBrowserWindowAppearance (backgroundColor) {
  return {
    show: false,
    backgroundColor,
    paintWhenInitiallyHidden: true
  }
}

// 窗口先隐藏创建。页面通知就绪、加载失败或超时后再显示一次。
function attachHiddenWindowReveal (window, options = {}) {
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : DEFAULT_REVEAL_TIMEOUT_MS
  let revealed = false
  let timer = null

  function finishTimer () {
    if (!timer) return
    clearTimeout(timer)
    timer = null
  }

  function reveal (reason) {
    if (revealed) return false
    revealed = true
    finishTimer()
    if (!isUsableWindow(window)) return false
    showWindowWithoutFlash(window, { stealFocus: options.stealFocus })
    if (typeof options.onReveal === 'function') options.onReveal(reason || 'reveal')
    return true
  }

  if (typeof window.once === 'function') {
    window.once('closed', () => {
      revealed = true
      finishTimer()
    })
    if (options.revealOnReadyToShow !== false) {
      window.once('ready-to-show', () => reveal('ready-to-show'))
    }
  }
  if (timeoutMs > 0) timer = setTimeout(() => reveal('timeout'), timeoutMs)

  return {
    reveal,
    isRevealed () {
      return revealed
    }
  }
}

module.exports = {
  BUSINESS_WINDOW_BACKGROUND,
  DEFAULT_REVEAL_TIMEOUT_MS,
  WORKBENCH_WINDOW_BACKGROUND,
  attachHiddenWindowReveal,
  createBrowserWindowAppearance,
  restoreVisibleWindow,
  showWindowWithoutFlash
}
