const path = require('path')
const { assertAllowedPort } = require('../../../scripts/port-policy')

const devServerPort = 8001
assertAllowedPort(devServerPort, 'vue-userList 开发服务')

module.exports = {
  // 部署应用包时的基本 URL，保证 Electron 本地文件可以加载资源。
  publicPath: './',
  // Vue CLI 构建输出目录。
  outputDir: 'dist',
  // 保存文件时不执行 ESLint 检查。
  lintOnSave: false,
  // 不使用包含运行时编译器的 Vue 构建版本。
  runtimeCompiler: false,
  // 生产环境不生成 sourceMap，减少发布文件体积。
  productionSourceMap: false,
  // 不为 HTML 中的静态资源启用 SRI。
  integrity: false,
  // webpack 扩展配置。
  chainWebpack: (config) => {
    // 使用 Vue CLI 的 runtime-only 构建，并保留项目源码别名。
    config.resolve.alias
      .set('@', path.resolve(__dirname, './src'))
    // 减少启动阶段提前读取的异步页面资源。
    config.plugins.delete('prefetch')
    config.plugins.delete('preload')
  },
  configureWebpack: (config) => {
    if (process.env.NODE_ENV === 'production') {
      // 生产构建使用 webpack production 模式。
      config.mode = 'production'
      /* // 打包文件大小配置
      config.performance = {
        maxEntrypointSize: 10000000,
        maxAssetSize: 30000000
      } */
    } else {
      // 开发构建使用 webpack development 模式。
      config.mode = 'development'
    }
  },
  // CSS 提取、sourceMap 和 CSS Modules 配置。
  css: {
    // 将 CSS 提取为独立文件。
    extract: true,
    // 不生成 CSS sourceMap。
    sourceMap: false,
    // CSS 预处理器额外配置。
    loaderOptions: {}
  },
  // CPU 多核时启用 thread-loader，提高旧页面构建速度。
  parallel: require('os').cpus().length > 1,
  // PWA 插件配置，当前项目不启用额外选项。
  pwa: {},
  // 旧版 Vue 页面开发服务器配置。
  devServer: {
    open: true,
    host: 'localhost',
    port: devServerPort,
    https: false,
    hotOnly: false,
    // 将旧页面 API 请求代理到本地后端服务。
    before: (app) => { },
    proxy: {
      '/api': {
        target: 'http://localhost:8089', // 要代理的目标地址
        changeOrigin: true, // 是否跨域
        // localhost:8888/api/user => 触发代理 =>
        //  http://www.baidu.com/user  想要这种
        //  http://www.baidu.com/api/user  下面是目前的
        // pathRewrite: {
        '^/api': '' // 相当于将跨域代理之后的地址进行再次替换 就可以将 /api去掉
        // }
      }
    }
  },
  // Vue CLI 第三方插件配置。
  pluginOptions: {

  }
}
