const crypto = require('crypto')
const fs = require('fs')
const fsp = fs.promises
const path = require('path')
const { dialog, shell } = require('electron')
const { createUpdateMetadataContent, normalizeBusinessVersion } = require("../workbench/update/updater-runtime")
const { prepareVersionedProjectOutputDirectory } = require("../workbench/project/project-output")
const { getWorkspaceId } = require("../workbench/update/update-feed")

// 判断目标安装包是否被正在运行的安装程序占用。
function isLockedOutputError (error) {
  return ['EBUSY', 'EPERM', 'EACCES'].includes(error?.code)
}

// 复制安装包；同名旧产物被占用时改用带时间戳的文件名，避免重复构建直接失败。
async function copyArtifactToAvailablePath (sourcePath, targetPath) {
  try {
    await fsp.copyFile(sourcePath, targetPath)
    return targetPath
  } catch (error) {
    if (!isLockedOutputError(error)) throw error
    const extension = path.extname(targetPath)
    const fileName = path.basename(targetPath, extension)
    const fallbackPath = path.join(path.dirname(targetPath), `${fileName}-${Date.now()}${extension}`)
    await fsp.copyFile(sourcePath, fallbackPath)
    return fallbackPath
  }
}

// 将构建产物导出到当前项目的一次独立打包目录，保留历史安装包。
async function exportToProject (sourcePath, projectRoot, type, outputName) {
  const outputDirectory = await prepareVersionedProjectOutputDirectory(projectRoot, type)
  const target = path.join(outputDirectory, outputName)
  return copyArtifactToAvailablePath(sourcePath, target)
}

function calculateFileSha512 (filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha512')
    const stream = fs.createReadStream(filePath)
    stream.on('data', (chunk) => hash.update(chunk))
    stream.on('error', reject)
    stream.on('end', () => resolve(hash.digest('base64')))
  })
}

// 写入版本、摘要与工作区标识，客户端只接受同工作区的更新。
async function writeWindowsUpdateMetadata (installerPath, configVersion, projectRoot) {
  const fileInfo = await fsp.stat(installerPath)
  const version = normalizeBusinessVersion(configVersion)
  const content = createUpdateMetadataContent({
    version,
    workspaceId: getWorkspaceId(projectRoot),
    fileName: path.basename(installerPath),
    downloadUrl: path.basename(installerPath),
    sha512: await calculateFileSha512(installerPath),
    size: fileInfo.size,
    releaseDate: new Date().toISOString()
  })
  const metadataPath = path.join(path.dirname(installerPath), 'latest.yml')
  await fsp.writeFile(metadataPath, content, 'utf8')
  return metadataPath
}

async function showBuildResult (getWindow, outputPath, action, metadataPath = '') {
  const window = getWindow()
  if (!window || window.isDestroyed()) return
  const message = action === 'installer' ? '安装包已生成到工作台 apps/electron/.nsis-output。' : '资源文件已生成到工作台 apps/electron/.nsis-output。'
  const detail = metadataPath ? `${outputPath}\n${metadataPath}` : outputPath
  const options = { type: 'info', title: '构建完成', message, detail, buttons: ['打开位置', '关闭'], cancelId: 1 }
  const result = await dialog.showMessageBox(window, options)
  if (result.response === 0) shell.showItemInFolder(outputPath)
}

module.exports = {
  calculateFileSha512,
  exportToProject,
  showBuildResult,
  writeWindowsUpdateMetadata
}
