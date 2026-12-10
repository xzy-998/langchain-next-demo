const fsp = require('fs').promises
const path = require('path')
const { createBlockingProcessNsisFunctions, createInstallProcessCheck, createUninstallProcessCheck } = require('../nsis-process-guard')
const { formatNsisProductVersion } = require("../workbench/update/updater-runtime")
const { getTemplateRoot, getToolRoot } = require('./config')
const { getWorkspaceId } = require("../workbench/update/update-feed")
const { createRichLicenseRtf } = require('./license-document')

// 转义 NSIS 字符串中的美元符号和双引号，保证产品文案可安全写入脚本。
function escapeNsisString (value) {
  return String(value || '').replace(/\$/g, '$$$$').replace(/"/g, '$\\"')
}

// 将文件路径转为 Windows 绝对路径，再按 NSIS 字符串规则转义。
function escapeNsisPath (value) {
  return escapeNsisString(path.resolve(value).replaceAll('/', '\\'))
}

// 按保存格式生成安装协议；未标记格式的旧配置继续按纯文本读取。
function createLicenseRtf (value, format) {
  if (format === 'html') return createRichLicenseRtf(value)
  const text = String(value || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  let content = ''
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    const code = text.charCodeAt(index)
    if (character === '\n') content += '\\par\r\n'
    else if (character === '\t') content += '\\tab '
    else if (character === '\\' || character === '{' || character === '}') content += `\\${character}`
    else if (code >= 32 && code <= 126) content += character
    else content += `\\u${code > 32767 ? code - 65536 : code}?`
  }
  return `{\\rtf1\\ansi\\ansicpg936\\deff0{\\fonttbl{\\f0\\fnil\\fcharset134 Microsoft YaHei;}}\\viewkind4\\uc1\\pard\\lang2052\\f0\\fs20 ${content}\\par}`
}

// 定位卸载函数内的进程检测区块，用新的检测脚本替换并保留其余流程。
function replaceUninstallProcessCheck (uiSource, replacement) {
  const fnStart = uiSource.indexOf('Function un.onUninstall')
  if (fnStart < 0) throw new Error('NSIS 模板缺少卸载进程检测区域')
  const fnEnd = uiSource.indexOf('FunctionEnd', fnStart)
  const fnBody = fnEnd < 0 ? uiSource.slice(fnStart) : uiSource.slice(fnStart, fnEnd)
  const marker = '#此处检测当前是否有程序正在运行'
  const commentOffset = fnBody.indexOf(marker)
  const endIfOffset = fnBody.indexOf('${EndIf}', commentOffset)
  if (commentOffset < 0 || endIfOffset < 0) throw new Error('NSIS 模板缺少卸载进程检测区域')
  let start = fnStart + commentOffset
  while (start > fnStart && (uiSource[start - 1] === ' ' || uiSource[start - 1] === '\t')) start -= 1
  let end = fnStart + endIfOffset + '${EndIf}'.length
  if (uiSource[end] === '\r') end += 1
  if (uiSource[end] === '\n') end += 1
  return `${uiSource.slice(0, start)}${replacement}${uiSource.slice(end)}`
}

// 为两套皮肤处理首次静默安装及自动更新，更新仅覆盖归属匹配的原目录。
function applyUpdateInstallScript (source) {
  const prepare = [
    '',
    '; 自定义页面不会执行 Section；静默安装与卸载必须登记原生执行页。',
    'Page instfiles skipNativeProgressPage',
    'UninstPage instfiles un.skipNativeProgressPage',
    '; 手动模式仍完全使用皮肤页面，不显示额外的原生进度页。',
    'Function skipNativeProgressPage',
    '  ${IfNot} ${Silent}',
    '    Abort',
    '  ${EndIf}',
    'FunctionEnd',
    'Function un.skipNativeProgressPage',
    '  ${IfNot} ${Silent}',
    '    Abort',
    '  ${EndIf}',
    'FunctionEnd',
    '; 只允许相同工作区覆盖更新；旧包缺少标识时也不能推断归属。',
    'Function validateWorkspaceInstall',
    '  ReadINIStr $R0 "$INSTDIR\\workspace-install.ini" "application" "workspaceId"',
    '  ${If} $R0 != "${WORKSPACE_ID}"',
    '    MessageBox MB_OK|MB_ICONSTOP "安装包与当前应用的项目工作区标识不一致或缺失，无法覆盖更新。" /SD IDOK',
    '    StrCpy $R0 0',
    '    SetErrorLevel 2',
    '    Return',
    '  ${EndIf}',
    '  ReadINIStr $updatePreviousExe "$INSTDIR\\workspace-install.ini" "application" "exeName"',
    '  StrCpy $R0 1',
    'FunctionEnd',
    '; 识别更新参数；/D 指定的原目录优先，否则读取工作区的安装登记。',
    'Function prepareUpdateInstall',
    '  StrCpy $isUpdateInstall "0"',
    '  ${GetParameters} $R0',
    '  ClearErrors',
    '  ${GetOptions} $R0 "--updated" $R1',
    '  ${IfNot} ${Errors}',
    '    StrCpy $isUpdateInstall "1"',
    '    SetSilent silent',
    '  ${EndIf}',
    '  ${IfNot} ${Silent}',
    '    Return',
    '  ${EndIf}',
    '  ${If} $INSTDIR == "1"',
    '    Call GenerateSetupAddress',
    '  ${EndIf}',
    '  ; 首次 /S 安装允许新目录；--updated 及已有安装仍必须验证归属。',
    '  ${If} $isUpdateInstall == "0"',
    '    IfFileExists "$INSTDIR\\workspace-install.ini" validateSilentInstall',
    '    IfFileExists "$INSTDIR\\uninst.exe" validateSilentInstall',
    '    Return',
    '  ${EndIf}',
    'validateSilentInstall:',
    '  Call validateWorkspaceInstall',
    '  ${If} $R0 == 0',
    '    Abort',
    '  ${EndIf}',
    'FunctionEnd',
    ''
  ].join('\r\n')
  const section = [
    'Section "silentInstallSec" SEC01',
    '  ${IfNot} ${Silent}',
    '    Goto updateInstallDone',
    '  ${EndIf}',
    '  ; 等待旧应用正常退出，防止安装时文件仍被占用。',
    '  StrCpy $R2 0',
    'updateWaitForExit:',
    '  Call FindBlockingProcesses',
    '  ${If} $R0 != 0',
    '  ${AndIf} $updatePreviousExe != ""',
    '    nsProcess::_FindProcess "$updatePreviousExe"',
    '    Pop $R0',
    '  ${EndIf}',
    '  ${If} $R0 == 0',
    '    IntOp $R2 $R2 + 1',
    '    ${If} $R2 >= 150',
    '      MessageBox MB_OK|MB_ICONSTOP "原程序尚未退出，请关闭后重新安装更新。" /SD IDOK',
    '      SetErrorLevel 2',
    '      Abort',
    '    ${EndIf}',
    '    Sleep 200',
    '    Goto updateWaitForExit',
    '  ${EndIf}',
    '  SetOverwrite on',
    '  ClearErrors',
    '  Call ExtractFunc',
    '  ; 文件版本必须等于本次发布版本，避免安装失败后继续打开旧程序。',
    '  ${GetFileVersion} "$INSTDIR\\${EXE_NAME}" $R0',
    '  ${If} ${Errors}',
    '  ${OrIf} $R0 != "${PRODUCT_VERSION}"',
    '    MessageBox MB_OK|MB_ICONSTOP "更新文件写入失败，请手动安装新版本。" /SD IDOK',
    '    SetErrorLevel 2',
    '    Abort',
    '  ${EndIf}',
    '  Call CreateUninstall',
    '  Call CreateAppShortcut',
    '  ; 产品改名后同步桌面入口，防止遗留旧版本快捷方式。',
    '  SetShellVarContext all',
    '  CreateShortCut "$DESKTOP\\${PRODUCT_NAME}.lnk" "$INSTDIR\\${EXE_NAME}"',
    '  SetShellVarContext current',
    '  ${GetParameters} $R0',
    '  ClearErrors',
    '  ${GetOptions} $R0 "--force-run" $R1',
    '  ${IfNot} ${Errors}',
    '    SetOutPath "$INSTDIR"',
    '    Exec \'"$INSTDIR\\${EXE_NAME}"\'',
    '  ${EndIf}',
    'updateInstallDone:',
    'SectionEnd'
  ].join('\r\n')
  const silentSection = /Section "silentInstallSec"[^\r\n]*[\s\S]*?SectionEnd/
  if (!silentSection.test(source)) throw new Error('NSIS 模板缺少静默安装入口')
  return '\ufeffVar updatePreviousExe\r\nVar isUpdateInstall\r\nVar installExtracted\r\nVar installProgress\r\nVar extractProgressDigits\r\nVar extractProgressSkipLine\r\n' + source.replace(/^\ufeff/, '').replace(silentSection, () => section)
    .replace(/(Function ExtractCallback\s+Pop \$1\s+Pop \$2)/, '$1\r\n    ; 静默更新没有皮肤窗口，回调仅消费进度参数。\r\n    ${If} ${Silent}\r\n      Return\r\n    ${EndIf}') + prepare
}

// 按用户选择清理本工作区数据并反馈实际删除进度；更新及显式保留参数优先于界面选项。
function applyUninstallDataCleanup (source) {
  const silentSection = [
    'Section "un.silentInstallSec" SEC02',
    '  ${IfNot} ${Silent}',
    '    Goto silentUninstallDone',
    '  ${EndIf}',
    '  ; 静默入口只允许卸载本工作区，避免错误路径导致误删。',
    '  ReadINIStr $R0 "$INSTDIR\\workspace-install.ini" "application" "workspaceId"',
    '  ${If} $R0 != "${WORKSPACE_ID}"',
    '    SetErrorLevel 2',
    '    Abort',
    '  ${EndIf}',
    '  ; 无界面确认时不强制关闭程序，由调用方退出应用后重试。',
    '  Call un.FindBlockingProcesses',
    '  ${If} $R0 == 0',
    '    SetErrorLevel 2',
    '    Abort',
    '  ${EndIf}',
    '  ; 与两套皮肤默认勾选的“保留我的数据”保持一致。',
    '  StrCpy $sReserveData "1"',
    '  Call un.RemoveFiles',
    'silentUninstallDone:',
    'SectionEnd'
  ].join('\r\n')
  const cleanup = [
    'Function un.RemoveFiles',
    '  ; 准备、数据清理、文件删除和登记清理分别反馈当前阶段。',
    '  ${IfNot} ${Silent}',
    '    StrCpy $UnInstallValue "1"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrUnInstProgress" "value" "1"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_tip" "text" "正在准备卸载"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_pos" "text" "1%"',
    '  ${EndIf}',
    '  ; 更新或显式要求保留数据时，不得因未加载皮肤选项而清理用户数据。',
    '  ${GetParameters} $R0',
    '  ClearErrors',
    '  ${GetOptions} $R0 "--updated" $R1',
    '  ${IfNot} ${Errors}',
    '    StrCpy $sReserveData "1"',
    '  ${EndIf}',
    '  ClearErrors',
    '  ${GetOptions} $R0 "/KEEP_APP_DATA" $R1',
    '  ${IfNot} ${Errors}',
    '    StrCpy $sReserveData "1"',
    '  ${EndIf}',
    '  ClearErrors',
    '  ; Electron 数据目录固定归属于工作区，包含本地存储、登录状态和缓存。',
    '  ; 皮肤插件返回 0 表示未勾选，1 表示保留数据。',
    '  ${If} $sReserveData == "0"',
    '    ${IfNot} ${Silent}',
    '      nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_tip" "text" "正在清理数据"',
    '    ${EndIf}',
    '    SetShellVarContext current',
    '    ClearErrors',
    '    RMDir /r "$APPDATA\\${WORKSPACE_ID}"',
    '    ${If} ${Errors}',
    '      SetErrorLevel 2',
    '      ${If} ${Silent}',
    '        Return',
    '      ${EndIf}',
    '      ; 清理失败时回到卸载选项页，保留卸载入口以便重试。',
    '      nsNiuniuSkin::SetControlAttribute $hInstallDlg "btnClose" "enabled" "true"',
    '      nsNiuniuSkin::ShowPageItem $hInstallDlg "wizardTab" ${INSTALL_PAGE_UNISTCONFIG}',
    '      StrCpy $R8 "应用数据清理失败，请关闭占用程序后重试。$\\r$\\n数据目录：$APPDATA\\${WORKSPACE_ID}"',
    '      StrCpy $R7 "0"',
    '      Call un.ShowMsgBox',
    '      Pop $0',
    '      SetErrorLevel 2',
    '      Return',
    '    ${EndIf}',
    '  ${EndIf}',
    '  ; 本地与 UNC 安装目录统一使用长路径格式，避免安装成功却无法卸载深层文件。',
    '  StrCpy $R2 "$INSTDIR" 4',
    '  ${If} $R2 != "\\\\?\\"',
    '    StrCpy $R2 "$INSTDIR" 2',
    '    ${If} $R2 == "\\\\"',
    '      StrCpy $R2 "$INSTDIR" "" 2',
    '      StrCpy $R2 "\\\\?\\UNC\\$R2"',
    '    ${Else}',
    '      StrCpy $R2 "\\\\?\\$INSTDIR"',
    '    ${EndIf}',
    '  ${Else}',
    '    StrCpy $R2 "$INSTDIR"',
    '  ${EndIf}',
    '  ; 静默卸载没有皮肤窗口；移除程序成功后再删除安装登记。',
    '  ${If} ${Silent}',
    '    SetOutPath "$TEMP"',
    '    ClearErrors',
    '    RMDir /r "$R2"',
    '    ${If} ${Errors}',
    '      SetErrorLevel 2',
    '      Return',
    '    ${EndIf}',
    '    Call un.DeleteShotcutAndInstallInfo',
    '    SetErrorLevel 0',
    '    Return',
    '  ${EndIf}',
    '  ; 先统计全部子目录的文件，再逐个删除，避免固定累加导致提前到达 100%。',
    '  StrCpy $uninstallFileTotal "0"',
    '  StrCpy $uninstallFileDone "0"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_tip" "text" "正在统计文件"',
    '  ${Locate} "$R2" "/L=F /G=1 /M=*.*" "un.onCountUninstallFile"',
    '  StrCpy $UnInstallValue "5"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrUnInstProgress" "value" "5"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_pos" "text" "5%"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_tip" "text" "正在删除文件"',
    '  SetOutPath "$TEMP"',
    '  ${Locate} "$R2" "/L=F /G=1 /M=*.*" "un.onDeleteFileFound"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_tip" "text" "正在清理目录"',
    '  ClearErrors',
    '  RMDir /r "$R2"',
    '  ${If} ${Errors}',
    '    SetErrorLevel 2',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "btnClose" "enabled" "true"',
    '    nsNiuniuSkin::ShowPageItem $hInstallDlg "wizardTab" ${INSTALL_PAGE_UNISTCONFIG}',
    '    StrCpy $R8 "部分程序文件未能删除，请关闭占用程序并检查目录权限后重试。"',
    '    StrCpy $R7 "0"',
    '    Call un.ShowMsgBox',
    '    Pop $0',
    '    SetErrorLevel 2',
    '    Return',
    '  ${EndIf}',
    '  StrCpy $UnInstallValue "98"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrUnInstProgress" "value" "98"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_pos" "text" "98%"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_tip" "text" "正在完成卸载"',
    '  Call un.DeleteShotcutAndInstallInfo',
    '  SetErrorLevel 0',
    '  StrCpy $UnInstallValue "100"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_tip" "text" "卸载完成"',
    '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_pos" "text" "100%"'
  ].join('\r\n')
  const deleteFile = [
    '; 按 Locate 提供的文件路径删除，只有成功删除才计入已完成数量。',
    'Function un.onDeleteFileFound',
    '  ClearErrors',
    '  Delete "$R9"',
    '  ${IfNot} ${Errors}',
    '    IntOp $uninstallFileDone $uninstallFileDone + 1',
    '    ${If} $uninstallFileTotal > 0',
    '      System::Int64Op $uninstallFileDone * 90',
    '      Pop $0',
    '      System::Int64Op $0 / $uninstallFileTotal',
    '      Pop $0',
    '      IntOp $0 $0 + 5',
    '      ${If} $0 > 95',
    '        StrCpy $0 "95"',
    '      ${EndIf}',
    '      ${If} $0 > $UnInstallValue',
    '        StrCpy $UnInstallValue $0',
    '        ${IfNot} ${Silent}',
    '          nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrUnInstProgress" "value" "$UnInstallValue"',
    '          nsNiuniuSkin::SetControlAttribute $hInstallDlg "un_progress_pos" "text" "$UnInstallValue%"',
    '        ${EndIf}',
    '      ${EndIf}',
    '    ${EndIf}',
    '  ${EndIf}',
    '  ; 单个文件失败后继续尝试其余文件，最终目录删除结果负责判定卸载失败。',
    '  ClearErrors',
    '  Push "LocateNext"',
    'FunctionEnd',
    '',
    '; 统计本次卸载的实际文件数量，空目录不会引发除零。',
    'Function un.onCountUninstallFile',
    '  IntOp $uninstallFileTotal $uninstallFileTotal + 1',
    '  Push "LocateNext"',
    'FunctionEnd'
  ].join('\r\n')
  if (!source.includes('Function un.RemoveFiles')) throw new Error('NSIS 模板缺少卸载文件清理入口')
  const silentUninstall = /Section "un\.silentInstallSec"[^\r\n]*[\s\S]*?SectionEnd/
  if (!silentUninstall.test(source)) throw new Error('NSIS 模板缺少静默卸载入口')
  // 原脚本的控件名称与皮肤 XML 不一致，需读取实际的复选框。
  return 'Var uninstallFileTotal\r\nVar uninstallFileDone\r\n' + source.replace('"chkReserveData" "selected"', '"chkbox_userdata" "selected"')
    .replace(silentUninstall, () => silentSection)
    .replace(/^[ \t]*Call un\.DeleteShotcutAndInstallInfo\s*$/m, '')
    .replace('${Locate} "$INSTDIR" "/G=0 /M=*.*" "un.onDeleteFileFound"', '')
    .replace(/Function un\.onDeleteFileFound\b[\s\S]*?FunctionEnd/, () => deleteFile)
    .replace('Function un.RemoveFiles', () => cleanup)
}

// 按实际配置写入文案，接入两套皮肤的安装卸载进度、进程检查和自动更新流程。
async function applyInstallerTextConfig (config, current, tempRoot, extractor = null) {
  const commonPath = path.join(tempRoot, 'SetupScripts', 'commonfunc.nsh')
  const uiPath = path.join(tempRoot, 'SetupScripts', current.skin, current.uiFile)
  let commonSource = await fsp.readFile(commonPath, 'utf16le')

  // 旧解压插件会漏掉长路径文件；复用工具链的 7-Zip，并以退出码阻止损坏安装继续登记。
  const toolRoot = extractor?.directory || getToolRoot()
  const extraction = [
    'Function ExtractFunc',
    '  StrCpy $installExtracted "0"',
    '  StrCpy $installProgress "1"',
    '  ; 静默安装没有皮肤窗口，手动安装按准备、解压、收尾阶段显示真实状态。',
    '  ${IfNot} ${Silent}',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrProgress" "value" "1"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_tip" "text" "正在准备文件"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_pos" "text" "1%"',
    '  ${EndIf}',
    '  InitPluginsDir',
    '  SetOutPath "$PLUGINSDIR"',
    '  File /oname=7z.exe "' + escapeNsisPath(path.join(toolRoot, '7z.exe')) + '"',
    '  File /oname=7z.dll "' + escapeNsisPath(path.join(toolRoot, '7z.dll')) + '"',
    '  ; 压缩包只写入临时目录，避免安装目录留下中间文件。',
    '  SetCompress off',
    '  File /oname=application.7z "${INSTALL_7Z_PATH}"',
    '  SetCompress auto',
    '  StrCpy $installProgress "10"',
    '  ${IfNot} ${Silent}',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrProgress" "value" "10"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_tip" "text" "正在解压文件"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_pos" "text" "10%"',
    '  ${EndIf}',
    '  Call extractArchiveWithProgress',
    '  Pop $R0',
    '  Delete "$PLUGINSDIR\\application.7z"',
    '  ${If} $R0 != "0"',
    '    SetErrorLevel 2',
    '    ${If} ${Silent}',
    '      Abort',
    '    ${EndIf}',
    '    Return',
    '  ${EndIf}',
    '  SetOutPath "$INSTDIR"',
    '  StrCpy $installExtracted "1"',
    '  StrCpy $installProgress "90"',
    '  ${IfNot} ${Silent}',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrProgress" "value" "90"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_tip" "text" "正在完成安装"',
    '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_pos" "text" "90%"',
    '  ${EndIf}',
    'FunctionEnd'
  ].join('\r\n')
  commonSource = commonSource.replace(/Function ExtractFunc\b[\s\S]*?FunctionEnd/, () => extraction)
  // 使用现有 System 插件读取 7-Zip 的实际进度，不增加安装器运行依赖。
  commonSource += '\r\n' + [
    '; 接收 $0 中的进度输出；保留跨批次数字，仅接受每行开头的 0～100 百分比。',
    'Function updateExtractProgress',
    '  StrCpy $1 0',
    'extractProgressCharacter:',
    '  StrCpy $2 $0 1 $1',
    '  StrCmp $2 "" extractProgressParsed',
    '  ${If} $2 == "$\\r"',
    '  ${OrIf} $2 == "$\\n"',
    '    StrCpy $extractProgressDigits ""',
    '    StrCpy $extractProgressSkipLine "0"',
    '  ${ElseIf} $extractProgressSkipLine != "1"',
    '    ${StrStr} $3 "0123456789" "$2"',
    '    ${If} $3 != ""',
    '      StrCpy $extractProgressDigits "$extractProgressDigits$2"',
    '      StrLen $3 $extractProgressDigits',
    '      ${If} $3 > 3',
    '        StrCpy $extractProgressSkipLine "1"',
    '      ${EndIf}',
    '    ${ElseIf} $2 == "%"',
    '      ${If} $extractProgressDigits != ""',
    '      ${AndIf} $extractProgressDigits <= 100',
    '        ; 解压占总进度的 10%～90%，快捷方式和卸载登记完成前不显示 100%。',
    '        IntOp $3 $extractProgressDigits * 80',
    '        IntOp $3 $3 / 100',
    '        IntOp $3 $3 + 10',
    '        ${If} $3 > $installProgress',
    '          StrCpy $installProgress $3',
    '          ${IfNot} ${Silent}',
    '            nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrProgress" "value" "$installProgress"',
    '            nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_pos" "text" "$installProgress%"',
    '          ${EndIf}',
    '        ${EndIf}',
    '      ${EndIf}',
    '      StrCpy $extractProgressSkipLine "1"',
    '    ${ElseIf} $2 != " "',
    '      StrCpy $extractProgressSkipLine "1"',
    '    ${ElseIf} $extractProgressDigits != ""',
    '      StrCpy $extractProgressSkipLine "1"',
    '    ${EndIf}',
    '  ${EndIf}',
    '  IntOp $1 $1 + 1',
    '  Goto extractProgressCharacter',
    'extractProgressParsed:',
    'FunctionEnd',
    '',
    '; 隐藏启动原有 7-Zip，通过管道持续消费输出，退出码仍决定解压是否成功。',
    'Function extractArchiveWithProgress',
    '  StrCpy $extractProgressDigits ""',
    '  StrCpy $extractProgressSkipLine "0"',
    '  ; 现有 NSIS 2.46 为 32 位；指针使用其支持的 i 类型和数字寄存器。',
    '  System::Call \'*(i 12, i 0, i 1) i .r13\'',
    '  System::Call \'kernel32::CreatePipe(*i .r11, *i .r12, i r13, i 0) i .r0\'',
    '  ${If} $0 == 0',
    '    System::Free $R3',
    '    Push 2',
    '    Return',
    '  ${EndIf}',
    '  System::Call \'kernel32::SetHandleInformation(i r11, i 1, i 0)\'',
    '  System::Call \'kernel32::CreateFileW(w "NUL", i 0x80000000, i 3, i r13, i 3, i 0, i 0) i .r19\'',
    '  System::Free $R3',
    '  System::Call \'*(i 68, i 0, i 0, i 0, i 0, i 0, i 0, i 0, i 0, i 0, i 0, i 0x101, &i2 0, &i2 0, i 0, i r19, i r12, i r12) i .r13\'',
    '  System::Alloc 16',
    '  Pop $R4',
    '  System::Call `kernel32::CreateProcessW(w "$PLUGINSDIR\\7z.exe", w \'"$PLUGINSDIR\\7z.exe" x "$PLUGINSDIR\\application.7z" "-o$INSTDIR" -y -aoa -bso0 -bse0 -bsp1\', i 0, i 0, i 1, i 0x08000000, i 0, i 0, i r13, i r14) i .r0`',
    '  System::Free $R3',
    '  System::Call \'kernel32::CloseHandle(i r12)\'',
    '  System::Call \'kernel32::CloseHandle(i r19)\'',
    '  ${If} $0 == 0',
    '    System::Free $R4',
    '    System::Call \'kernel32::CloseHandle(i r11)\'',
    '    Push 2',
    '    Return',
    '  ${EndIf}',
    '  System::Call \'*$R4(i .r15, i .r12)\'',
    '  System::Free $R4',
    '  System::Call \'kernel32::CloseHandle(i r12)\'',
    '  System::Alloc 1024',
    '  Pop $R6',
    'extractReadProgress:',
    '  System::Call \'kernel32::ReadFile(i r11, i r16, i 1023, *i .r4, i 0) i .r0\'',
    '  ${If} $0 != 0',
    '  ${AndIf} $4 > 0',
    '    ; ReadFile 不附加结束符，按实际字节数补齐后再读取 ASCII 百分比。',
    '    IntOp $2 $R6 + $4',
    '    System::Call \'*$2(&i1 0)\'',
    '    System::Call \'*$R6(&m1024 .r0)\'',
    '    Call updateExtractProgress',
    '    Goto extractReadProgress',
    '  ${EndIf}',
    '  System::Call \'kernel32::WaitForSingleObject(i r15, i -1)\'',
    '  System::Call \'kernel32::GetExitCodeProcess(i r15, *i .r10)\'',
    '  System::Call \'kernel32::CloseHandle(i r15)\'',
    '  System::Call \'kernel32::CloseHandle(i r11)\'',
    '  System::Free $R6',
    '  Push $R0',
    'FunctionEnd'
  ].join('\r\n') + '\r\n'

  // 首次安装和覆盖安装均写入同一工作区标识，保存本次实际的程序文件名。
  commonSource = commonSource.replace('Function CreateUninstall', [
    'Function CreateUninstall',
    '  ; 改名升级后删除旧入口，避免快捷方式继续启动旧版本。',
    '  ReadINIStr $R0 "$INSTDIR\\workspace-install.ini" "application" "exeName"',
    '  ${If} $R0 != ""',
    '  ${AndIf} $R0 != "${EXE_NAME}"',
    '    Delete "$INSTDIR\\$R0"',
    '  ${EndIf}',
    '  ReadINIStr $R0 "$INSTDIR\\workspace-install.ini" "application" "productName"',
    '  ${If} $R0 != ""',
    '  ${AndIf} $R0 != "${PRODUCT_NAME}"',
    '    SetShellVarContext all',
    '    Delete "$DESKTOP\\$R0.lnk"',
    '    Delete "$SMPROGRAMS\\$R0\\$R0.lnk"',
    '    Delete "$SMPROGRAMS\\$R0\\卸载$R0.lnk"',
    '    RMDir "$SMPROGRAMS\\$R0"',
    '    SetShellVarContext current',
    '  ${EndIf}',
    '  WriteINIStr "$INSTDIR\\workspace-install.ini" "application" "workspaceId" "${WORKSPACE_ID}"',
    '  WriteINIStr "$INSTDIR\\workspace-install.ini" "application" "exeName" "${EXE_NAME}"',
    '  WriteINIStr "$INSTDIR\\workspace-install.ini" "application" "productName" "${PRODUCT_NAME}"'
  ].join('\r\n'))

  if (config.defaultSetupPath) {
    const defaultPath = escapeNsisString(config.defaultSetupPath)
    commonSource = commonSource.replace(
      'StrCpy $INSTDIR "$PROGRAMFILES32\\${INSTALL_APPEND_PATH}"',
      `StrCpy $INSTDIR "${defaultPath}"`
    )
  }
  if (!commonSource.includes('Function un.TerminateBlockingProcesses')) {
    commonSource = `${commonSource.replace(/\s+$/, '')}\r\n\r\n${createBlockingProcessNsisFunctions()}`
  }
  await fsp.writeFile(commonPath, commonSource, 'utf16le')

  const agreementText = escapeNsisString(config.licenseAgreementText)
  // 公共解压函数先于皮肤主体编译，窗口变量也必须先声明才能被正确绑定。
  const uiSource = (await fsp.readFile(uiPath, 'utf16le')).replace(/^\ufeff/, '').replace(/^Var hInstallDlg\s*$/m, '')
  const agreementTitle = `\tnsNiuniuSkin::SetControlAttribute $hInstallDlg "licensename" "text" "${agreementText}"`
  const agreementButton = `\tnsNiuniuSkin::SetControlAttribute $hInstallDlg "btnAgreement" "text" "${agreementText}"`
  const installProcessMatcher = /[ \t]*#此处检测当前是否有程序正在运行[^\r\n]*[\s\S]*?(?=[ \t]*nsNiuniuSkin::GetControlAttribute \$hInstallDlg "editDir" "text")/
  const installProcessConfirmation = createInstallProcessCheck()
  if (!installProcessMatcher.test(uiSource)) throw new Error('NSIS 模板缺少安装进程检测区域')
  const uiContent = replaceUninstallProcessCheck(
    uiSource
      // 手动运行安装包时，也不能选中其他工作区的已安装目录进行覆盖。
      .replace('StrCpy $sSetupPath "$INSTDIR"', [
        'StrCpy $sSetupPath "$INSTDIR"',
        '  IfFileExists "$INSTDIR\\workspace-install.ini" checkSelectedWorkspace',
        '  IfFileExists "$INSTDIR\\uninst.exe" checkSelectedWorkspace selectedWorkspaceReady',
        'checkSelectedWorkspace:',
        '  Call validateWorkspaceInstall',
        '  ${If} $R0 == 0',
        '    Goto InstallAbort',
        '  ${EndIf}',
        'selectedWorkspaceReady:'
      ].join('\r\n'))
      .replace(/^[ \t]*nsNiuniuSkin::SetControlAttribute \$hInstallDlg "licensename" "text".*$/m, agreementTitle)
      .replace(/^[ \t]*#?nsNiuniuSkin::SetControlAttribute \$hInstallDlg "btnAgreement" "text".*$/m, agreementButton)
      // 安装登记完成后再结束进度，避免解压刚完成便提前显示成功。
      .replace('StrCpy $InstallState "1"', [
        'StrCpy $installProgress "100"',
        '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "slrProgress" "value" "100"',
        '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_tip" "text" "安装完成"',
        '  nsNiuniuSkin::SetControlAttribute $hInstallDlg "progress_pos" "text" "100%"',
        '  StrCpy $InstallState "1"'
      ].join('\r\n'))
      .replace(installProcessMatcher, installProcessConfirmation)
      // 后台解压失败时恢复配置页，不能生成快捷方式或显示安装完成。
      .replace('BgWorker::CallAndWait', [
        'BgWorker::CallAndWait',
        '  ${If} $installExtracted != "1"',
        '    nsNiuniuSkin::SetControlAttribute $hInstallDlg "btnClose" "enabled" "true"',
        '    nsNiuniuSkin::ShowPageItem $hInstallDlg "wizardTab" ${INSTALL_PAGE_CONFIG}',
        '    StrCpy $R8 "安装文件解压失败，请检查磁盘空间及目标目录权限后重试。"',
        '    StrCpy $R7 "0"',
        '    Call ShowMsgBox',
        '    Pop $0',
        '    Goto InstallAbort',
        '  ${EndIf}'
      ].join('\r\n')),
    createUninstallProcessCheck()
  )
  await fsp.writeFile(uiPath, applyUpdateInstallScript('Var hInstallDlg\r\n' + applyUninstallDataCleanup(uiContent)), 'utf16le')
}

// 生成安装脚本，并在初始化时处理更新参数。
async function generateSetupScript (config, current, tempRoot, outputPath) {
  const root = getTemplateRoot(config.template)
  const source = await fsp.readFile(path.join(root, 'SetupScripts', current.skin, current.setupFile), 'utf16le')
  const values = {
    PRODUCT_NAME: config.productName,
    PRODUCT_PATHNAME: getWorkspaceId(config.projectRoot),
    INSTALL_APPEND_PATH: config.installAppendPath,
    INSTALL_DEFALT_SETUPPATH: config.defaultSetupPath,
    EXE_NAME: config.exeName,
    PRODUCT_VERSION: formatNsisProductVersion(config.version),
    PRODUCT_PUBLISHER: config.publisher,
    PRODUCT_LEGAL: config.legal,
    INSTALL_OUTPUT_NAME: config.outputName,
    INSTALL_7Z_PATH: '..\\app.7z',
    INSTALL_7Z_NAME: 'app.7z',
    INSTALL_RES_PATH: 'skin.zip',
    INSTALL_LICENCE_FILENAME: 'licence.rtf',
    INSTALL_ICO: 'install.ico',
    UNINSTALL_ICO: 'uninstall.ico'
  }
  // 注册表键与安装标识均由工作区生成，独立于所有可编辑安装信息。
  let content = `\ufeff!define WORKSPACE_ID "${getWorkspaceId(config.projectRoot)}"\r\n${source.replace(/^\ufeff/, '')}`
  for (const [name, value] of Object.entries(values)) {
    const matcher = new RegExp(`^!define\\s+${name}\\b.*$`, 'm')
    content = content.replace(matcher, `!define ${name} "${escapeNsisString(value)}"`)
  }
  content = content.replace(/^OutFile\s+.*$/m, `OutFile "${escapeNsisPath(outputPath)}"`)
  if (/Function \.onInit\b/.test(content)) {
    content = content.replace(/Function \.onInit\b/, 'Function .onInit\r\n\tCall prepareUpdateInstall')
  } else {
    content += '\r\n; 初始化自动更新安装参数。\r\nFunction .onInit\r\n\tCall prepareUpdateInstall\r\nFunctionEnd\r\n'
  }
  await fsp.writeFile(path.join(tempRoot, 'SetupScripts', current.skin, 'visual_setup.nsi'), content, 'utf16le')
}

module.exports = {
  applyInstallerTextConfig,
  createLicenseRtf,
  escapeNsisPath,
  escapeNsisString,
  generateSetupScript,
  replaceUninstallProcessCheck
}
