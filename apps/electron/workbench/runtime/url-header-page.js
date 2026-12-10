const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')
const { randomBytes } = require('node:crypto')
const { applyHeaderColor } = require('../project-header-patch')

// 悬停提示留在 40px 标题栏内，避免透明原生视图覆盖业务页面。
const headerTooltipStyle = `
.el-popper[role="tooltip"] {
  position: fixed !important;
  top: 20px !important;
  right: 248px !important;
  bottom: auto !important;
  left: auto !important;
  transform: translateY(-50%) !important;
  z-index: 6001 !important;
  pointer-events: none;
  transition: none !important;
  box-sizing: border-box;
  min-width: 0;
  max-width: calc(100% - 256px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.el-popper[role="tooltip"] .el-popper__arrow { display: none; }
@media (max-width: 280px) {
  .el-popper[role="tooltip"] { visibility: hidden; }
}
`

// 悬停提示留在 40px 标题栏内，避免透明原生视图覆盖业务页面。
const headerTooltipStyle = `
.el-popper[role="tooltip"] {
  position: fixed !important;
  top: 20px !important;
  right: 248px !important;
  bottom: auto !important;
  left: auto !important;
  transform: translateY(-50%) !important;
  z-index: 6001 !important;
  pointer-events: none;
  transition: none !important;
  box-sizing: border-box;
  min-width: 0;
  max-width: calc(100% - 256px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.el-popper[role="tooltip"] .el-popper__arrow { display: none; }
@media (max-width: 280px) {
  .el-popper[role="tooltip"] { visibility: hidden; }
}
`

// 仅为连接 URL 的开发窗口编译现有 Vue 3 标题栏，资源保留在内存中，不写业务项目。
// headerColor 来自打包配置，仅替换标题栏默认底色后编译。
async function createUrlHeaderPage (appRoot, headerColor = '') {
  const frontendRoot = path.join(appRoot, 'vue3-frontend')
  const frontendRequire = createRequire(path.join(frontendRoot, 'package.json'))
  const { parse, compileScript } = frontendRequire('@vue/compiler-sfc')
  const { build } = frontendRequire('esbuild')
  const filename = path.join(appRoot, 'injected-runtime', 'vue-userList', 'src', 'header.vue3.vue')
  const source = applyHeaderColor(await fs.readFile(filename, 'utf8'), headerColor)
  const { descriptor, errors } = parse(source, { filename })
  if (errors.length) throw errors[0]
  const component = compileScript(descriptor, { id: 'url-runtime-header', inlineTemplate: true, genDefaultAs: 'RuntimeHeader' })
  const componentStyle = descriptor.styles.map((style) => style.content).join('\n')
  const result = await build({
    stdin: {
      resolveDir: frontendRoot,
      sourcefile: 'url-runtime-header.js',
      contents: `import { createApp, h } from 'vue';
import { ElIcon, ElTooltip } from 'element-plus';
import baseStyle from 'element-plus/theme-chalk/base.css';
import iconStyle from 'element-plus/theme-chalk/el-icon.css';
import tooltipStyle from 'element-plus/theme-chalk/el-tooltip.css';
import popperStyle from 'element-plus/theme-chalk/el-popper.css';
import messageStyle from 'element-plus/theme-chalk/el-message.css';
${component.content}
// 样式仅作用于独立标题栏页面，不进入目标前端的 DOM。
const style = document.createElement('style');
style.textContent = [baseStyle, iconStyle, tooltipStyle, popperStyle, messageStyle, ${JSON.stringify(componentStyle)}, ${JSON.stringify(headerTooltipStyle)}].join('\\n');
document.head.appendChild(style);
const headerApp = createApp(RuntimeHeader);
headerApp.component('ElIcon', ElIcon);
// 相邻按钮共用提示位置，离开按钮立即收起旧提示。
headerApp.component('ElTooltip', {
  inheritAttrs: false,
  setup (_, { attrs, slots }) {
    return () => h(ElTooltip, { ...attrs, hideAfter: 0, enterable: false }, slots);
  }
});
headerApp.mount('#app');
// 页面销毁时释放 Vue 组件及组件订阅。
window.addEventListener('pagehide', () => headerApp.unmount(), { once: true });`
    },
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    minify: true,
    charset: 'utf8',
    loader: { '.css': 'text' },
    define: { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' },
    logLevel: 'silent'
  })
  const nonce = randomBytes(16).toString('hex')
  const script = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src data:; font-src data:"><title>Electron 标题栏</title></head><body><div id="app"></div><script nonce="${nonce}">${script}</script></body></html>`
  return `data:text/html;base64,${Buffer.from(html).toString('base64')}`
}

module.exports = { createUrlHeaderPage }
