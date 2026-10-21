const assert = require('node:assert/strict')
const {
  BUSINESS_WINDOW_BACKGROUND,
  WORKBENCH_WINDOW_BACKGROUND,
  attachHiddenWindowReveal,
  createBrowserWindowAppearance,
  restoreVisibleWindow,
  showWindowWithoutFlash
} = require('./window-presentation')

function createFakeWindow (overrides = {}) {
  const listeners = {}
  return {
    destroyed: false,
    visible: false,
    minimized: false,
    alwaysOnTop: false,
    movedTop: false,
    focused: false,
    isDestroyed () { return this.destroyed },
    isMinimized () { return this.minimized },
    restore () { this.minimized = false },
    show () { this.visible = true },
    moveTop () { this.movedTop = true },
    focus () { this.focused = true },
    setAlwaysOnTop (value) { this.alwaysOnTop = Boolean(value); this.lastAlwaysOnTop = Boolean(value) },
    once (event, listener) {
      listeners[event] = listeners[event] || []
      listeners[event].push(listener)
    },
    emit (event) {
      for (const listener of listeners[event] || []) listener()
    },
    ...overrides
  }
}

async function wait (ms) {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

async function main () {
  assert.equal(WORKBENCH_WINDOW_BACKGROUND, '#edf2f7')
  assert.equal(BUSINESS_WINDOW_BACKGROUND, '#4d94f0')
  assert.deepEqual(createBrowserWindowAppearance('#123456'), {
    show: false,
    backgroundColor: '#123456',
    paintWhenInitiallyHidden: true
  })

  const hidden = createFakeWindow({ minimized: true })
  assert.equal(showWindowWithoutFlash(hidden), true)
  assert.equal(hidden.minimized, false)
  assert.equal(hidden.visible, true)
  assert.equal(hidden.focused, true)
  assert.equal(hidden.alwaysOnTop, false)

  const existing = createFakeWindow()
  assert.equal(restoreVisibleWindow(existing), true)
  assert.equal(existing.visible, true)
  assert.equal(existing.lastAlwaysOnTop, false)

  const reasons = []
  const pending = createFakeWindow()
  const presentation = attachHiddenWindowReveal(pending, {
    timeoutMs: 40,
    revealOnReadyToShow: false,
    onReveal: (reason) => reasons.push(reason)
  })
  assert.equal(presentation.isRevealed(), false)
  assert.equal(pending.visible, false)
  assert.equal(presentation.reveal('renderer-ready'), true)
  assert.equal(presentation.reveal('timeout'), false)
  assert.equal(pending.visible, true)
  assert.equal(presentation.isRevealed(), true)
  assert.deepEqual(reasons, ['renderer-ready'])
  await wait(60)
  assert.deepEqual(reasons, ['renderer-ready'])

  const painted = createFakeWindow()
  const paintedReasons = []
  attachHiddenWindowReveal(painted, {
    timeoutMs: 80,
    onReveal: (reason) => paintedReasons.push(reason)
  })
  painted.emit('ready-to-show')
  assert.equal(painted.visible, true)
  assert.deepEqual(paintedReasons, ['ready-to-show'])

  const timed = createFakeWindow()
  const timedPresentation = attachHiddenWindowReveal(timed, { timeoutMs: 30 })
  await wait(50)
  assert.equal(timed.visible, true)
  assert.equal(timedPresentation.isRevealed(), true)

  const closed = createFakeWindow()
  const closedPresentation = attachHiddenWindowReveal(closed, { timeoutMs: 30 })
  closed.destroyed = true
  closed.emit('closed')
  await wait(50)
  assert.equal(closed.visible, false)
  assert.equal(closedPresentation.reveal('renderer-ready'), false)

  assert.equal(showWindowWithoutFlash(null), false)
  assert.equal(restoreVisibleWindow({ isDestroyed: () => true }), false)

  console.log('window-presentation.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
