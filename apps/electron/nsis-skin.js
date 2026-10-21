const fs = require('fs')
const fsp = fs.promises
const path = require('path')

const backgroundTargets = {
  welcome: [
    { file: 'configpage.xml', area: 'welcome' },
    { file: 'installingpage.xml', area: 'welcome' },
  ],
  directory: [{ file: 'configpage.xml', area: 'directory' }],
  finish: [{ file: 'finishpage.xml', area: 'welcome' }],
  uninstall: [
    { file: 'uninstallpage.xml', area: 'welcome' },
    { file: 'uninstallingpage.xml', area: 'welcome' },
    { file: 'uninstallfinishpage.xml', area: 'welcome' },
  ],
}

// 根据图片扩展名返回浏览器和预览所需的 MIME 类型。
function getImageMime (file) {
  const extension = path.extname(file).toLowerCase()
  if (extension === '.jpg' || extension === '.jpeg') return 'image/jpeg'
  if (extension === '.bmp') return 'image/bmp'
  if (extension === '.ico') return 'image/x-icon'
  return 'image/png'
}

// 将本地图片转换为可直接用于 Vue 预览的 Data URL。
async function readImageData (file) {
  const data = await fsp.readFile(file)
  return `data:${getImageMime(file)};base64,${data.toString('base64')}`
}

// 按页面类型替换 DUILIB XML 中对应区域的背景引用。
function replaceBackgroundReference (content, area, reference) {
  const escapedReference = reference.replaceAll('/', '\\')
  if (area === 'directory') {
    return content.replace(
      /(<VerticalLayout\b[^>]*\bname="moreconfiginfo"[^>]*\bbkimage=")[^"]*(")/,
      `$1${escapedReference}$2`,
    )
  }
  return content.replace(
    /(<VerticalLayout\b(?=[^>]*\bwidth="480")(?=[^>]*\bheight="250")[^>]*\bbkimage=")[^"]*(")/,
    `$1file='${escapedReference}'$2`,
  )
}

// 复制模板皮肤到临时目录，并应用配置者选择的四类背景图片。
async function copySkinWithBackgrounds (sourceDir, targetDir, backgrounds = {}) {
  await fsp.cp(sourceDir, targetDir, { recursive: true })
  for (const [area, sourceFile] of Object.entries(backgrounds)) {
    if (!sourceFile || !backgroundTargets[area]) continue
    const extension = path.extname(sourceFile).toLowerCase()
    if (!['.png', '.jpg', '.jpeg', '.bmp'].includes(extension)) {
      throw new Error('背景图片只支持 PNG、JPG、JPEG 或 BMP 格式')
    }
    const relativeImage = `form\\background-${area}${extension}`
    const targetImage = path.join(targetDir, relativeImage)
    await fsp.copyFile(sourceFile, targetImage)
    // 部分 Demo 皮肤还会从根目录读取 bg1 或 uninstall_bg*，PNG 图片同时覆盖这些约定资源。
    if (extension === '.png') {
      const conventionFiles = area === 'welcome'
        ? ['bg1.png']
        : area === 'directory'
          ? ['bg2.png']
        : area === 'uninstall'
          ? ['uninstall_bg1.png', 'uninstall_bg2.png', 'uninstall_bg3.png']
          : []
      for (const file of conventionFiles) {
        const conventionPath = path.join(targetDir, file)
        if (await fsp.stat(conventionPath).catch(() => null)) await fsp.copyFile(sourceFile, conventionPath)
      }
    }
    for (const target of backgroundTargets[area]) {
      const xmlPath = path.join(targetDir, target.file)
      const content = await fsp.readFile(xmlPath, 'utf8')
      const replaced = replaceBackgroundReference(content, target.area, relativeImage)
      await fsp.writeFile(xmlPath, replaced, 'utf8')
    }
  }
}

module.exports = {
  getImageMime,
  readImageData,
  replaceBackgroundReference,
  copySkinWithBackgrounds,
}
