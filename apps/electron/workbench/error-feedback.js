const { rules } = require('./error-guides.json')

const errorGuides = rules.map((item) => ({ ...item, pattern: new RegExp(item.pattern, 'i') }))
let dialogQueue = Promise.resolve()

// 主进程与页面使用相同错误规则，未知错误只给出排查步骤，不推测具体根因。
function describeError (error) {
  const original = error && typeof error === 'object' && 'message' in error
    ? String(error.message)
    : String(error ?? '未提供错误信息')
  const guide = errorGuides.find((item) => item.pattern.test(original))
  return {
    original,
    reason: guide?.reason || '当前操作未完成，现有错误信息不足以确定具体原因。',
    solution: guide?.solution || '保存原始错误和触发步骤，查看主进程日志；重新打开工作台后运行环境体检，仍失败时向维护者提供故障报告。'
  }
}

// 页面不可用时使用系统对话框展示错误，按顺序显示以免多个模态窗口互相覆盖。
function showNativeError (error, getWindow = () => null, logFile = '') {
  const detail = describeError(error)
  dialogQueue = dialogQueue.then(async () => {
    const { dialog } = require('electron')
    const window = getWindow()
    const options = {
      type: 'error',
      title: '操作失败',
      message: `报错原因：${detail.reason}`,
      detail: `解决办法：${detail.solution}\n\n原始错误：${detail.original}${logFile ? `\n\n日志位置：${logFile}` : ''}`,
      buttons: ['知道了']
    }
    if (window && !window.isDestroyed()) await dialog.showMessageBox(window, options)
    else await dialog.showMessageBox(options)
  }).catch((failure) => console.error('错误提示窗口显示失败:', failure))
  return dialogQueue
}

module.exports = { describeError, showNativeError }
