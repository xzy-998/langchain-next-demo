const fsp = require('fs').promises
const path = require('path')
const { collectFrontendOutput, rewriteAbsolutePageAssets } = require("../workbench/project/project-config")
const { createBuildEnvironment, createViteWorkerSafeConfig } = require("../workbench/build/vite4-build-compatibility")
const { createWebpackBuildEnvironment } = require("../workbench/build/webpack-build-compatibility")
const { isWin7Runtime, WIN7_CHROME_TARGET } = require('./windows-runtime')
const { withProjectAssetPathPatch } = require('../workbench/project-path-patch')
const { detectUseVue3Header, detectVueMajor, withProjectHeaderPatch } = require('../workbench/project-header-patch')
const { withProjectMutationGuard } = require('../workbench/project-mutation-guard')
const { parseFrontendBuildCommand, resolvePackageManagerCommand, createFrontendBuildArguments } = require('./frontend-build-command')
const { runCommand } = require('./run-command')

// 参数列表尚未包含指定标志时再追加，避免覆盖用户已填写的构建参数。
function appendFlag (args, flag, ...values) {
  return args.includes(flag) ? args : [...args, flag, ...values]
}

// 校验构建后的页面资源全部使用 Electron 可加载的相对路径。
async function assertRelativePageAssets (indexPath) {
  const indexHtml = await fsp.readFile(indexPath, 'utf8').catch(() => '')
  if (!indexHtml) throw new Error(`页面构建完成后未找到 index.html：${indexPath}`)
  if (/(?:src|href)=["']\/(?!\/)/i.test(indexHtml)) {
    throw new Error('页面资源使用了绝对路径，Electron 本地打开会白屏。请将 Vite base 或 Vue CLI publicPath 设为 ./')
  }
}

function readProjectPackageConfig (projectRoot) {
  try {
    return JSON.parse(require('fs').readFileSync(path.join(projectRoot, 'package.json'), 'utf8'))
  } catch {
    return {}
  }
}

// 在不保留业务项目文件改动的前提下构建前端页面。
async function buildBusinessFrontend ({
  projectRoot,
  targetVueDist,
  config,
  bundledHeader,
  onLog,
  signal,
  onChild
}) {
  await withProjectMutationGuard(projectRoot, async () => {
    await withProjectHeaderPatch(projectRoot, bundledHeader, detectVueMajor(projectRoot) >= 3 || detectUseVue3Header(projectRoot), async () => {
      await withProjectAssetPathPatch(projectRoot, async (patches) => {
        const patchedFiles = (patches || []).map((item) => item.relativePath)
        if (patchedFiles.some((name) => /router/i.test(name) || name === 'src/main.js' || name === 'src/main.ts')) {
          onLog?.('已将 HTML5 history 路由临时改为 hash，避免安装后白屏')
        }
        if (patchedFiles.some((name) => /^\.env(?:\..+)?\.local$/.test(name))) {
          onLog?.('已补齐安装包前端环境变量，接口请求走桌面协议代理')
        }
        const packageConfig = readProjectPackageConfig(projectRoot)
        const isWebpack = config.projectBuildMode === 'webpack' || (!config.projectBuildMode && process.env.ELECTRON_FRONTEND_MODE === 'webpack')
        const isNuxt = Boolean((packageConfig.dependencies || {}).nuxt || (packageConfig.devDependencies || {}).nuxt)
        const vueBuildEnv = isWebpack
          ? createWebpackBuildEnvironment()
          : createBuildEnvironment(projectRoot)
        if (isWebpack) onLog?.('已关闭 webpack 多线程编译，避免 Windows 下 thread-loader 启动失败')
        const parsed = parseFrontendBuildCommand(config.buildCommand)
        const buildScript = parsed.script
        if (!Object.prototype.hasOwnProperty.call(packageConfig.scripts || {}, buildScript)) {
          throw new Error(`package.json 中没有脚本 ${buildScript}，请检查页面构建命令`)
        }
        onLog?.(`使用页面构建命令：${parsed.command}`)
        const scriptBody = String(packageConfig.scripts?.[buildScript] || '')
        // Nuxt2 自定义路由可只生成 SPA 的 200.html，必须确认本次执行的是静态生成脚本。
        const nuxtPackage = isNuxt ? readProjectPackageConfig(path.join(projectRoot, 'node_modules', 'nuxt')) : {}
        const nuxt2Generate = String(nuxtPackage.version || '').startsWith('2.') && /\bnuxt(?:\.cmd)?\s+generate(?:\s|$)/i.test(scriptBody)
        const supportsOutputFlag = !isNuxt && (
          isWebpack ? /\bvue-cli-service\b/i.test(scriptBody) : /\bvite\b/i.test(scriptBody)
        )
        const safeViteConfig = (!isWebpack && !isNuxt)
          ? await createViteWorkerSafeConfig(projectRoot, path.dirname(path.dirname(targetVueDist)), buildScript, {
            chromeTarget: isWin7Runtime(config) ? WIN7_CHROME_TARGET : ''
          })
          : ''
        let extraArgs = [...parsed.extraArgs]
        if (supportsOutputFlag) {
          extraArgs = appendFlag(extraArgs, isWebpack ? '--dest' : '--outDir', targetVueDist)
          if (!isWebpack) {
            extraArgs = appendFlag(extraArgs, '--base', './')
            extraArgs = appendFlag(extraArgs, '--config', safeViteConfig)
          }
        }
        const commandArgs = createFrontendBuildArguments(parsed, extraArgs)
        const managerCommand = resolvePackageManagerCommand(parsed.packageManager, projectRoot)
        let lastError
        for (let attempt = 1; attempt <= 2; attempt += 1) {
          const logLines = []
          const captureLog = (line) => {
            logLines.push(String(line || ''))
            onLog?.(line)
          }
          try {
            if (isWebpack) {
              await fsp.rm(path.join(projectRoot, 'node_modules', '.cache', 'babel-loader'), { recursive: true, force: true }).catch(() => {})
            }
            await runCommand(
              managerCommand,
              commandArgs,
              projectRoot,
              captureLog,
              vueBuildEnv,
              signal,
              onChild
            )
            lastError = null
            break
          } catch (error) {
            lastError = error
            const message = `${error instanceof Error ? error.message : String(error)}\n${logLines.join('\n')}`
            if (attempt === 1 && /UNKNOWN|babel-loader|VirtualAlloc|spawn UNKNOWN/i.test(message)) {
              onLog?.(`前端构建失败，正在清理缓存后重试：${error instanceof Error ? error.message : String(error)}`)
              await fsp.rm(path.join(projectRoot, 'node_modules', '.cache'), { recursive: true, force: true }).catch(() => {})
              continue
            }
            throw error
          }
        }
        if (lastError) throw lastError
        await finalizeFrontendOutput(projectRoot, targetVueDist, { nuxt2Generate })
      })
    })
  })
}

// iframe 集成 SDK 延后执行，让安装包首屏不等待远程服务，保留本地运行时的加载顺序。
const deferDesktopIframeSdk = (html) => String(html).replace(
  /<script\b[^>]*\bsrc\s*=\s*(["'])(?:https?:)?\/\/[^"']*\/web-sdk\/zj_iframe_sdk\.min\.js(?:\?[^"']*)?\1[^>]*>/gi,
  (scriptTag) => {
    // 已声明异步或延后执行的 SDK 保留原配置，避免重复追加属性。
    if (/\s(?:async|defer)(?:\s|=|>)/i.test(scriptTag)) return scriptTag
    return scriptTag.replace(/>$/, ' defer>')
  }
)

// 外网 Element UI 样式完成下载后再启用，避免慢网阻塞本地页面首屏。
const deferDesktopElementStyles = (html) => String(html).replace(
  /<link\b[^>]*\bhref\s*=\s*(["'])(?:https?:)?\/\/unpkg\.com\/element-ui(?:@[^/"']+)?\/lib\/theme-chalk\/index\.css(?:\?[^"']*)?\1[^>]*>/gi,
  (linkTag) => {
    // 已有媒体条件或加载事件的样式保持原配置，仅处理普通外网样式引用。
    if (!/\brel\s*=\s*(["'])stylesheet\1/i.test(linkTag) || /\s(?:media|onload)\s*=/i.test(linkTag)) return linkTag
    return linkTag.replace(/\s*\/?>(?:\s*)$/, ' media="print" onload="this.media=\'all\'">')
  }
)

// 按明确的静态生成模式收集页面，处理资源路径和远程脚本，再校验本地资源引用。
const finalizeFrontendOutput = async (projectRoot, targetVueDist, options = {}) => {
  const indexPath = await collectFrontendOutput(projectRoot, targetVueDist, options)
  const original = await fsp.readFile(indexPath, 'utf8').catch(() => '')
  const rewritten = deferDesktopElementStyles(deferDesktopIframeSdk(rewriteAbsolutePageAssets(original)))
  // 页面内容发生变化时才写回构建目录，不修改业务项目的入口模板。
  if (rewritten && rewritten !== original) await fsp.writeFile(indexPath, rewritten, 'utf8')
  await assertRelativePageAssets(indexPath)
  return indexPath
}

module.exports = {
  assertRelativePageAssets,
  buildBusinessFrontend,
  finalizeFrontendOutput
}
