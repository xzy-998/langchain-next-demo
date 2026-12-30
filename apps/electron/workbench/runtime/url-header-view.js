const path = require('node:path')

// 将现有标题栏挂载到独立原生视图，为 URL 页面保留扣除标题栏后的完整视口。
function attachUrlHeader (window, pageUrl, webPreferences, onError) {
  const { View, WebContentsView, ipcMain } = require('electron')
  // 使用真正的业务内容视图，避免 BrowserWindow 默认页面在容器外继续从窗口顶部绘制。
  const pageView = new WebContentsView({ webPreferences })
  const pageContents = pageView.webContents
  // 明确绑定主窗口的业务页面，供已有 IPC 校验及菜单操作使用。
  window.webContents = pageContents
  const rootView = new View()
  const headerView = new WebContentsView({
    webPreferences: { preload: path.join(__dirname, 'url-header-preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  })
  const headerContents = headerView.webContents
  headerView.setBackgroundColor('#00000000')
  window.setContentView(rootView)
  rootView.addChildView(pageView)
  rootView.addChildView(headerView)
  let overlay = false
  let headerHeight = 40
  // 标题栏页面可随标题栏颜色预览整体重建，信任校验始终跟随当前页面地址。
  let currentPageUrl = pageUrl

  // 标题栏仅接受自身固定内存页面主框架的消息，不放开业务页面以外的 IPC 来源。
  const isTrustedSender = (event) => !headerContents.isDestroyed() &&
    event.sender === headerContents && event.senderFrame === headerContents.mainFrame && event.senderFrame.url === currentPageUrl

  // 用新的内存页面替换标题栏内容，保留原有的视图结构与监听。
  const loadHeaderPage = (nextPageUrl) => {
    currentPageUrl = nextPageUrl
    return headerContents.loadURL(nextPageUrl).catch(onError)
  }

  // 窗口尺寸变化时重新布局，固定定位及 100vh 均以业务页面自身视口计算。
  const updateBounds = () => {
    if (window.isDestroyed() || pageContents.isDestroyed()) return
    const [width, height] = window.getContentSize()
    pageView.setBounds({ x: 0, y: 40, width, height: Math.max(0, height - 40) })
    headerView.setBounds({ x: 0, y: 0, width, height: overlay ? height : Math.min(height, headerHeight) })
  }
  // 读取业务页面在根视图中的原点，供嵌入式原生视图把页面内坐标换算成窗口坐标。
  const getPageOrigin = () => {
    const bounds = pageView.getBounds()
    return { x: bounds.x, y: bounds.y }
  }
  // 将嵌入式原生视图插在业务页面之上、标题栏之下，保持标题栏弹层始终位于最上层。
  const attachOverlayView = (view) => {
    if (!view) return
    const headerIndex = Array.from(rootView.children || []).indexOf(headerView)
    if (headerIndex >= 0) rootView.addChildView(view, headerIndex)
    else rootView.addChildView(view)
  }
  // 面板收起或页面切换时从根视图移除嵌入式原生视图，保留视图自身供下次挂载。
  const detachOverlayView = (view) => {
    if (!view) return
    try { rootView.removeChildView(view) } catch {}
  }
  // 仅允许标题栏请求展开更新弹窗或提示区域，限制普通提示高度。
  const onLayout = (event, layout) => {
    if (!isTrustedSender(event)) return
    overlay = layout?.overlay === true
    const height = Number(layout?.height)
    headerHeight = Number.isFinite(height) ? Math.min(160, Math.max(40, Math.ceil(height))) : 40
    updateBounds()
  }
  // 禁止标题栏内存页面被导航替换或创建新窗口。
  const preventNavigation = (event) => event.preventDefault()
  headerContents.on('will-navigate', preventNavigation)
  headerContents.on('will-redirect', preventNavigation)
  headerContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  ipcMain.on('runtime-header:layout', onLayout)
  window.on('resize', updateBounds)
  updateBounds()
  loadHeaderPage(pageUrl)

  // 关闭外层窗口前先执行业务页的 beforeunload，保留表单等页面原有的退出拦截。
  const onWindowClose = (event) => {
    if (pageContents.isDestroyed()) return
    event.preventDefault()
    pageContents.close({ waitForBeforeUnload: true })
  }
  // 业务页确认退出并销毁后再关闭外层窗口，随后统一释放标题栏。
  const onPageDestroyed = () => {
    if (!window.isDestroyed()) window.close()
  }
  window.on('close', onWindowClose)
  pageContents.once('destroyed', onPageDestroyed)

  // BaseWindow 不会自动销毁子视图，关闭时同时释放业务页、标题栏和专用监听。
  const cleanup = () => {
    window.removeListener('resize', updateBounds)
    window.removeListener('close', onWindowClose)
    ipcMain.removeListener('runtime-header:layout', onLayout)
    pageContents.removeListener('destroyed', onPageDestroyed)
    if (!headerContents.isDestroyed()) headerContents.close({ waitForBeforeUnload: false })
    if (!pageContents.isDestroyed()) pageContents.close({ waitForBeforeUnload: false })
  }
  window.once('closed', cleanup)
  return { isTrustedSender, loadHeaderPage, getPageOrigin, attachOverlayView, detachOverlayView }
}

module.exports = { attachUrlHeader }
