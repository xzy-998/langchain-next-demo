<template>
  <div class="header">
    <!-- 更新入口：发现新版本显示红点，下载时沿用进度与完成标记。 -->
    <el-tooltip class="item" effect="dark" :content="updateTooltip" placement="bottom">
      <span class="no-drag header-update" @click="appUpdate()">
        <span :class="['el-icon-refresh', { spinning: phase === 'checking' || phase === 'verifying' }]"></span>
        <span v-if="phase === 'downloading'" class="header-update-badge">{{ progressPercent }}%</span>
        <span v-else-if="phase === 'verifying'" class="header-update-badge">处理中</span>
        <span v-else-if="phase === 'downloaded'" class="header-update-badge is-ready">!</span>
        <span v-else-if="phase === 'available'" class="header-update-dot" aria-hidden="true"></span>
      </span>
    </el-tooltip>
    <el-tooltip class="item" effect="dark" content="通知" placement="bottom">
      <span class="no-drag el-icon-bell" @click="receiveMessage()"></span>
    </el-tooltip>
    <el-tooltip class="item" effect="dark" content="最小化到系统托盘" placement="bottom">
      <span class="no-drag el-icon-circle-close" @click="addMinimize(true)"></span>
    </el-tooltip>
    <el-tooltip class="item" effect="dark" content="最小化" placement="bottom">
      <span class="no-drag el-icon-minus" @click="addMinimize(false)"></span>
    </el-tooltip>
    <el-tooltip class="item" effect="dark" :content="windowStatus ? '窗口化' : '全屏'" placement="bottom">
      <span class="no-drag" :class="windowStatus ? 'el-icon-copy-document' : 'el-icon-full-screen'" @click="addWindowStatus"></span>
    </el-tooltip>
    <el-tooltip class="item" effect="dark" content="关闭程序" placement="bottom">
      <span class="no-drag el-icon-close" @click="addCloseWin"></span>
    </el-tooltip>

    <div
      ref="updateOverlay"
      id="electron-app-update-overlay"
      data-theme="light"
      :class="{ 'is-open': dialogVisible }"
      @click.self="onOverlayClick"
    >
      <div class="electron-app-update-card" role="dialog" aria-modal="true" aria-labelledby="electron-app-update-title">
        <div class="electron-app-update-icon" :class="'is-' + view.tone">
          <i :class="[view.icon, { spinning: phase === 'checking' || phase === 'verifying' }]"></i>
        </div>
        <h3 id="electron-app-update-title" class="electron-app-update-title">{{ view.title }}</h3>
        <p class="electron-app-update-desc">{{ view.desc }}</p>

        <div v-if="phase === 'available' || phase === 'downloaded'" class="electron-app-update-versions">
          <span class="electron-app-update-chip">当前 {{ currentVersion || '—' }}</span>
          <span class="electron-app-update-arrow">→</span>
          <span class="electron-app-update-chip is-new">最新 {{ updateVersion || '—' }}</span>
        </div>
        <div v-else-if="currentVersion && (phase === 'latest' || phase === 'checking')" class="electron-app-update-versions">
          <span class="electron-app-update-chip">当前版本 {{ currentVersion }}</span>
        </div>

        <p v-if="phase === 'available' && updateSizeLabel" class="electron-app-update-meta">更新包约 {{ updateSizeLabel }}</p>
        <div v-if="releaseNotes && (phase === 'available' || phase === 'downloaded')" class="electron-app-update-notes">{{ releaseNotes }}</div>

        <div v-if="phase === 'downloading'" class="electron-app-update-progress">
          <div class="electron-app-update-progress-value">{{ progressPercent }}%</div>
          <div class="electron-app-update-bar" aria-hidden="true">
            <div class="electron-app-update-bar-fill" :style="{ width: progressPercent + '%' }"></div>
          </div>
          <div class="electron-app-update-progress-meta">
            <span>{{ progressSizeLabel }}</span>
            <span>{{ progressSpeedLabel }}</span>
          </div>
        </div>

        <p v-if="errorDetail && (phase === 'error' || phase === 'unsupported')" class="electron-app-update-detail">{{ errorDetail }}</p>

        <div class="electron-app-update-actions">
          <template v-if="phase === 'available'">
            <button type="button" class="electron-app-update-btn" @click="closeDialog">稍后</button>
            <button type="button" class="electron-app-update-btn is-primary" @click="confirmDownload">立即更新</button>
          </template>
          <template v-else-if="phase === 'downloading' || phase === 'verifying'">
            <button type="button" class="electron-app-update-btn" @click="hideDownload">{{ phase === 'verifying' ? '后台处理' : '后台下载' }}</button>
          </template>
          <template v-else-if="phase === 'downloaded'">
            <button type="button" class="electron-app-update-btn" @click="closeDialog">稍后</button>
            <button type="button" class="electron-app-update-btn is-primary" @click="confirmInstall">立即安装并重启</button>
          </template>
          <template v-else-if="phase === 'checking'">
            <button type="button" class="electron-app-update-btn" @click="closeDialog">隐藏</button>
          </template>
          <button v-else type="button" class="electron-app-update-btn is-primary" @click="closeDialog">知道了</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
const versions = window.versions
const electronApi = window.electronApi
const UPDATE_OVERLAY_STYLE_ID = 'electron-app-update-style'
const UPDATE_OVERLAY_CSS = `#electron-app-update-overlay{position:fixed!important;inset:0!important;z-index:2147483000!important;display:none!important;align-items:center!important;justify-content:center!important;background:rgba(15,23,42,.62)!important;font-family:"Segoe UI","Microsoft YaHei",sans-serif!important;color:#0f172a!important;color-scheme:light!important;-webkit-app-region:no-drag!important}#electron-app-update-overlay.is-open{display:flex!important}#electron-app-update-overlay .electron-app-update-card{width:420px!important;max-width:calc(100vw - 48px)!important;background:#fff!important;color:#0f172a!important;border-radius:18px!important;padding:32px 28px 24px!important;box-shadow:0 24px 60px rgba(15,23,42,.28)!important;text-align:center!important}#electron-app-update-overlay .electron-app-update-title{margin:0 0 8px!important;font-size:20px!important;line-height:1.3!important;font-weight:700!important;color:#0f172a!important}#electron-app-update-overlay .electron-app-update-desc,#electron-app-update-overlay .electron-app-update-meta{margin:0 0 16px!important;font-size:13px!important;line-height:1.7!important;color:#334155!important}#electron-app-update-overlay .electron-app-update-icon{width:68px!important;height:68px!important;border-radius:22px!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0 auto 16px!important;font-size:30px!important}#electron-app-update-overlay .electron-app-update-icon.is-checking{background:#f1f5f9!important;color:#64748b!important}#electron-app-update-overlay .electron-app-update-icon.is-success{background:#ecfdf3!important;color:#16a34a!important}#electron-app-update-overlay .electron-app-update-icon.is-info{background:#eff6ff!important;color:#2563eb!important}#electron-app-update-overlay .electron-app-update-icon.is-warning{background:#fff7ed!important;color:#ea580c!important}#electron-app-update-overlay .electron-app-update-icon.is-danger{background:#fef2f2!important;color:#dc2626!important}#electron-app-update-overlay .electron-app-update-versions{display:flex!important;align-items:center!important;justify-content:center!important;gap:10px!important;margin-bottom:16px!important;flex-wrap:wrap!important}#electron-app-update-overlay .electron-app-update-chip{background:#f1f5f9!important;color:#334155!important;border-radius:999px!important;padding:4px 12px!important;font-size:12px!important;font-weight:600!important}#electron-app-update-overlay .electron-app-update-chip.is-new{background:#dcfce7!important;color:#166534!important}#electron-app-update-overlay .electron-app-update-arrow{color:#94a3b8!important;font-weight:700!important}#electron-app-update-overlay .electron-app-update-notes,#electron-app-update-overlay .electron-app-update-detail{width:100%!important;max-height:120px!important;overflow:auto!important;text-align:left!important;background:#f8fafc!important;border-radius:12px!important;padding:10px 12px!important;font-size:12px!important;line-height:1.6!important;color:#475569!important;white-space:pre-wrap!important;margin:0 0 8px!important}#electron-app-update-overlay .electron-app-update-progress{width:100%!important;margin:4px 0 8px!important}#electron-app-update-overlay .electron-app-update-progress-value{font-size:28px!important;font-weight:700!important;color:#0f172a!important;margin-bottom:10px!important}#electron-app-update-overlay .electron-app-update-bar{width:100%!important;height:12px!important;border-radius:999px!important;background:#e2e8f0!important;overflow:hidden!important}#electron-app-update-overlay .electron-app-update-bar-fill{height:100%!important;background:#2563eb!important;border-radius:999px!important}#electron-app-update-overlay .electron-app-update-progress-meta{display:flex!important;justify-content:space-between!important;gap:12px!important;margin-top:8px!important;font-size:12px!important;color:#64748b!important}#electron-app-update-overlay .electron-app-update-actions{display:flex!important;justify-content:center!important;gap:10px!important;width:100%!important;margin-top:8px!important}#electron-app-update-overlay .electron-app-update-btn{min-width:108px!important;height:36px!important;border:0!important;border-radius:10px!important;background:#e2e8f0!important;color:#0f172a!important;font-size:14px!important;font-weight:600!important;cursor:pointer!important}#electron-app-update-overlay .electron-app-update-btn.is-primary{background:#2563eb!important;color:#fff!important}`
export default {
  data () {
    return {
      versions,
      windowStatus: false,
      dialogVisible: false,
      phase: 'idle',
      currentVersion: '',
      updateVersion: '',
      releaseNotes: '',
      updateSize: 0,
      errorTitle: '',
      errorMessage: '',
      errorDetail: '',
      dismissedDownload: false,
      progress: {
        percent: 0,
        transferred: 0,
        total: 0,
        bytesPerSecond: 0
      },
      unsubscribers: [],
      checkWaiter: 0
    }
  },
  computed: {
    // 计算下载展示进度，准备完成前避免提前显示 100%。
    progressPercent () {
      const value = Number(this.progress.percent)
      if (!Number.isFinite(value)) return 0
      return Math.min(this.phase === 'downloading' ? 99 : 100, Math.max(0, Math.round(value)))
    },
    updateSizeLabel () {
      return this.formatBytes(this.updateSize || this.progress.total)
    },
    progressSizeLabel () {
      if (this.progress.total > 0) return `${this.formatBytes(this.progress.transferred)} / ${this.formatBytes(this.progress.total)}`
      if (this.progress.transferred > 0) return `已下载 ${this.formatBytes(this.progress.transferred)}`
      return '正在准备下载…'
    },
    progressSpeedLabel () {
      const speed = this.progress.bytesPerSecond > 0 ? `${this.formatBytes(this.progress.bytesPerSecond)}/s` : ''
      const remaining = this.progress.total > this.progress.transferred && this.progress.bytesPerSecond > 0
        ? this.formatEta((this.progress.total - this.progress.transferred) / this.progress.bytesPerSecond)
        : ''
      return [speed, remaining].filter(Boolean).join(' · ')
    },
    // 根据更新阶段显示标题栏提示。
    updateTooltip () {
      if (this.phase === 'checking') return '正在检查更新'
      if (this.phase === 'downloading') return `正在下载更新 ${this.progressPercent}%`
      if (this.phase === 'verifying') return '正在准备安装更新'
      if (this.phase === 'downloaded') return '更新已下载，点击安装'
      if (this.phase === 'available') return `发现新版本 ${this.updateVersion || ''}`.trim()
      return '检查更新'
    },
    // 按检查、下载和准备阶段生成弹窗文案。
    view () {
      if (this.phase === 'checking') {
        return { tone: 'checking', icon: 'el-icon-loading', title: '正在检查更新', desc: '正在连接更新服务器，请稍候。' }
      }
      if (this.phase === 'latest') {
        return { tone: 'success', icon: 'el-icon-success', title: '已是最新版本', desc: `当前版本 ${this.currentVersion || '未知'}，无需更新。` }
      }
      if (this.phase === 'available') {
        return { tone: 'info', icon: 'el-icon-download', title: '发现新版本', desc: '下载完成后需要重启应用才能完成安装。' }
      }
      if (this.phase === 'downloading') {
        return { tone: 'info', icon: 'el-icon-download', title: '正在下载更新', desc: '请保持网络连接，也可以先放到后台继续下载。' }
      }
      if (this.phase === 'verifying') {
        return { tone: 'checking', icon: 'el-icon-loading', title: '正在准备安装更新', desc: '下载已完成，正在校验并保存安装包，完成后即可安装。' }
      }
      if (this.phase === 'downloaded') {
        return { tone: 'success', icon: 'el-icon-success', title: '更新已就绪', desc: '重启更新后，应用会暂时关闭并在后台安装，可能需要几分钟。安装完成后会自动打开，请耐心等待，期间请勿重复启动应用。' }
      }
      if (this.phase === 'error') {
        return { tone: 'danger', icon: 'el-icon-error', title: this.errorTitle || '更新失败', desc: this.errorMessage || '无法获取或下载新版本。' }
      }
      if (this.phase === 'unsupported') {
        return { tone: 'warning', icon: 'el-icon-warning', title: this.errorTitle || '暂不能检查更新', desc: this.errorMessage || '当前环境不支持检查更新。' }
      }
      return { tone: 'info', icon: 'el-icon-info', title: '检查更新', desc: this.currentVersion ? `当前版本 ${this.currentVersion}` : '正在检查是否有新版本。' }
    }
  },
  watch: {
    dialogVisible (open) {
      if (open) {
        this.ensureUpdateOverlayStyle()
        this.$nextTick(() => this.mountOverlay())
      }
    }
  },
  mounted () {
    this.ensureUpdateOverlayStyle()
    this.$nextTick(() => this.mountOverlay())
    if (electronApi && electronApi.onUpdateStatus) this.unsubscribers.push(electronApi.onUpdateStatus((status) => this.applyStatus(status)))
    if (electronApi && electronApi.onDownloadProgress) {
      this.unsubscribers.push(electronApi.onDownloadProgress((value) => {
        this.applyProgress(value)
      }))
    }
    this.syncUpdateStatus()
  },
  updated () {
    this.mountOverlay()
  },
  beforeDestroy () {
    this.checkWaiter += 1
    this.unmountOverlay()
    this.unsubscribers.forEach((stop) => {
      if (typeof stop === 'function') stop()
    })
    this.unsubscribers = []
  },
  methods: {
    ensureUpdateOverlayStyle () {
      if (typeof document === 'undefined') return
      let style = document.getElementById(UPDATE_OVERLAY_STYLE_ID)
      if (!style) {
        style = document.createElement('style')
        style.id = UPDATE_OVERLAY_STYLE_ID
        style.textContent = UPDATE_OVERLAY_CSS
      }
      document.head.appendChild(style)
    },
    mountOverlay () {
      const el = this.$refs.updateOverlay
      if (el && el.parentNode !== document.body) document.body.appendChild(el)
    },
    unmountOverlay () {
      const el = this.$refs.updateOverlay
      if (el && el.parentNode) el.parentNode.removeChild(el)
    },
    formatBytes (bytes) {
      const value = Number(bytes)
      if (!Number.isFinite(value) || value <= 0) return ''
      const units = ['B', 'KB', 'MB', 'GB']
      let size = value
      let index = 0
      while (size >= 1024 && index < units.length - 1) {
        size /= 1024
        index += 1
      }
      const digits = size >= 10 || index === 0 ? 0 : 1
      return `${size.toFixed(digits)} ${units[index]}`
    },
    formatEta (seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0) return ''
      if (seconds < 60) return `约 ${Math.ceil(seconds)} 秒`
      if (seconds < 3600) return `约 ${Math.ceil(seconds / 60)} 分钟`
      return `约 ${Math.ceil(seconds / 3600)} 小时`
    },
    applyProgress (value) {
      if (value == null) return
      if (typeof value === 'number') {
        this.progress.percent = value
        return
      }
      this.progress = {
        percent: Number(value.percent) || 0,
        transferred: Number(value.transferred) || 0,
        total: Number(value.total) || this.progress.total || 0,
        bytesPerSecond: Number(value.bytesPerSecond) || 0
      }
    },
    // 决定当前阶段是否打开弹窗，后台处理时保持隐藏。
    shouldOpenDialog (next) {
      const nextPhase = String(next && next.phase || '')
      if (!nextPhase || nextPhase === 'idle') return false
      if (['checking', 'latest', 'available', 'downloading', 'verifying', 'downloaded', 'error', 'unsupported'].indexOf(nextPhase) < 0) return false
      if (['downloading', 'verifying'].includes(nextPhase) && this.dismissedDownload) return false
      if (nextPhase === 'checking' && !next.manual && !this.dialogVisible) return false
      if (nextPhase === 'latest' && !next.manual && !this.dialogVisible) return false
      return true
    },
    applyStatus (next) {
      if (!next || typeof next !== 'object') return
      const previous = this.phase
      if (next.phase === 'idle' && this.dialogVisible) {
        this.phase = previous === 'checking' || previous === 'idle' ? 'latest' : previous
        if (next.currentVersion) this.currentVersion = next.currentVersion
        return
      }
      if (next.phase) this.phase = next.phase
      if (next.currentVersion) this.currentVersion = next.currentVersion
      if (next.updateVersion) this.updateVersion = next.updateVersion
      if (typeof next.releaseNotes === 'string') this.releaseNotes = next.releaseNotes
      if (Number.isFinite(Number(next.updateSize))) this.updateSize = Number(next.updateSize) || 0
      if (next.progress) this.applyProgress(next.progress)
      if (next.error) {
        this.errorTitle = next.error.title || ''
        this.errorMessage = next.error.message || ''
        this.errorDetail = next.error.detail || ''
      }
      if (next.phase === 'downloading' && previous === 'available') this.dismissedDownload = false
      if (next.phase === 'downloaded') this.dismissedDownload = false
      if (this.shouldOpenDialog(next)) {
        this.ensureUpdateOverlayStyle()
        this.dialogVisible = true
      }
    },
    async syncUpdateStatus () {
      if (!electronApi || !electronApi.getUpdateStatus) return
      try {
        const current = await electronApi.getUpdateStatus()
        if (current) this.applyStatus(current)
      } catch (error) {
        console.error('读取更新状态失败:', error)
      }
    },
    closeDialog () {
      this.dialogVisible = false
    },
    // 下载或准备过程中禁止点击遮罩关闭。
    onOverlayClick () {
      if (!['downloading', 'verifying'].includes(this.phase)) this.closeDialog()
    },
    hideDownload () {
      this.dismissedDownload = true
      this.dialogVisible = false
    },
    confirmDownload () {
      this.dismissedDownload = false
      this.phase = 'downloading'
      this.progress.percent = 0
      this.dialogVisible = true
      if (electronApi && electronApi.requestUpdateDownload) {
        Promise.resolve(electronApi.requestUpdateDownload()).catch((error) => {
          this.phase = 'error'
          this.errorTitle = '下载更新失败'
          this.errorMessage = error instanceof Error ? error.message : '无法开始下载更新'
        })
      }
    },
    confirmInstall () {
      if (electronApi && electronApi.requestUpdateInstall) {
        Promise.resolve(electronApi.requestUpdateInstall()).catch((error) => {
          this.phase = 'error'
          this.errorTitle = '安装更新失败'
          this.errorMessage = error instanceof Error ? error.message : '无法开始安装更新'
        })
      }
    },
    addMinimize (stata) {
      versions.minimize(stata)
    },
    addWindowStatus () {
      this.windowStatus = !this.windowStatus
      versions.windowStatus()
    },
    addCloseWin () {
      versions.closeWin()
    },
    markCheckFailed (error) {
      this.phase = 'error'
      this.errorTitle = '检查更新失败'
      this.errorMessage = error instanceof Error ? error.message : '无法开始检查更新'
      this.errorDetail = ''
      this.dialogVisible = true
    },
    // 打开当前更新进度，空闲时发起更新检查。
    async appUpdate () {
      if (!electronApi || !electronApi.requestUpdateCheck) {
        this.$message.warning('请在 Electron 应用中检查更新')
        return
      }
      if (['available', 'downloading', 'verifying', 'downloaded'].includes(this.phase)) {
        this.dismissedDownload = false
        this.ensureUpdateOverlayStyle()
        this.dialogVisible = true
        return
      }
      const token = this.checkWaiter + 1
      this.checkWaiter = token
      this.phase = 'checking'
      this.ensureUpdateOverlayStyle()
      this.dialogVisible = true
      try {
        const result = electronApi.requestUpdateCheck()
        const status = result && typeof result.then === 'function' ? await result : null
        if (token !== this.checkWaiter) return
        if (status && typeof status === 'object') this.applyStatus(status)
        else {
          const current = await electronApi.getUpdateStatus()
          if (token !== this.checkWaiter) return
          if (current) this.applyStatus(current)
        }
        if (token === this.checkWaiter && this.phase === 'checking') this.phase = 'latest'
      } catch (error) {
        if (token !== this.checkWaiter) return
        this.markCheckFailed(error)
      }
    },
    receiveMessage () {
      versions.reveiveMessage()
    }
  }
}
</script>
<style>
html, body {
  height: 100%;
  margin: 0;
}
#app, .electron-app-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 100%;
  overflow: hidden;
}
.header {
  position: relative;
  z-index: 6000;
  width: 100%;
  height: 40px;
  box-sizing: border-box;
  flex: 0 0 40px;
  min-width: 0;
  background-color: pink;
  text-align: right;
  -webkit-app-region: drag;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.header ~ * {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow: auto;
}
.header .no-drag {
  padding: 5px 0;
  font-size: 20px;
  margin-right: 20px;
  color: red;
  cursor: pointer;
}
.no-drag {
  -webkit-app-region: no-drag;
}

.header-update {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.header-update .spinning,
.electron-app-update-icon .spinning {
  animation: app-update-spin 0.9s linear infinite;
}

.header-update .el-icon-refresh {
  margin-right: 0;
  padding: 0;
}

.header-update .header-update-dot {
  position: absolute;
  top: 0;
  right: -4px;
  width: 6px;
  height: 6px;
  margin: 0;
  padding: 0;
  border-radius: 50%;
  background: #dc2626;
  box-shadow: 0 0 0 2px #fff;
  pointer-events: none;
}

.header-update-badge {
  position: absolute;
  top: -4px;
  right: -12px;
  min-width: 28px;
  height: 16px;
  padding: 0 4px;
  margin: 0;
  border-radius: 8px;
  background: #16a34a;
  color: #fff;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
}

.header-update-badge.is-ready {
  min-width: 16px;
  right: -8px;
}

@keyframes app-update-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
