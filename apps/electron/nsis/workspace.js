const fsp = require('fs').promises
const path = require('path')
const { copySkinWithBackgrounds } = require('../nsis-skin')
const { materializeWindowsIcon } = require("../workbench/runtime/windows-icon")
const { applyInstallerTextConfig, createLicenseRtf } = require('./script-generate')

// 复制皮肤和图标，并按实际配置生成许可协议，留空时不继承模板正文。
async function copyBuildAssets (config, current, root, tempRoot, iconDirectory, extractor = null) {
  const tempScripts = path.join(tempRoot, 'SetupScripts')
  const tempSkin = path.join(tempScripts, current.skin)
  const tempSkinDir = path.join(tempSkin, 'skin')
  await fsp.mkdir(tempSkin, { recursive: true })
  const commonPath = path.join(tempScripts, 'commonfunc.nsh')
  await fsp.copyFile(path.join(root, 'SetupScripts', 'commonfunc.nsh'), commonPath)
  const commonSource = await fsp.readFile(commonPath, 'utf16le')
  const commonContent = commonSource.replace(
    '    File "${INSTALL_7Z_PATH}"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrProgress" "value" "1"\r\n' +
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_pos" "text" "正在准备安装文件..."\r\n' +
    '    SetCompress off\r\n    File "${INSTALL_7Z_PATH}"\r\n    SetCompress auto\r\n' +
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrProgress" "value" "10"\r\n' +
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_pos" "text" "10%"'
  )
  await fsp.writeFile(commonPath, commonContent, 'utf16le')
  await fsp.copyFile(path.join(root, 'SetupScripts', current.skin, current.uiFile), path.join(tempSkin, current.uiFile))
  const licensePath = path.join(tempSkin, 'licence.rtf')
  await fsp.writeFile(licensePath, createLicenseRtf(config.licenseContent, config.licenseFormat), 'ascii')
  await materializeWindowsIcon(config.installIcon, path.join(tempSkin, 'install.ico'), { iconDirectory })
  await materializeWindowsIcon(config.uninstallIcon, path.join(tempSkin, 'uninstall.ico'), { iconDirectory })
  await copySkinWithBackgrounds(config.skinDir, tempSkinDir, {
    welcome: config.welcomeBackground,
    directory: config.directoryBackground,
    finish: config.finishBackground,
    uninstall: config.uninstallBackground
  })
  await applyInstallerTextConfig(config, current, tempRoot, extractor)
  return tempSkinDir
}

module.exports = {
  copyBuildAssets
}
