function wrapNsisFunction (name, bodyLines) {
  return [`Function ${name}`, ...bodyLines, 'FunctionEnd', ''].join('\r\n')
}

function createFindBlockingProcessBody () {
  return [
    '\t; $R0=0 表示存在占用安装或卸载的其他进程。使用 nsProcess，避免隐藏启动 PowerShell。',
    '\tnsProcess::_FindProcess "${EXE_NAME}"',
    '\tPop $R0',
    '\t${If} $R0 == 0',
    '\t\tStrCpy $R0 "0"',
    '\t${Else}',
    '\t\tStrCpy $R0 "1"',
    '\t${EndIf}'
  ]
}

function createTerminateBlockingProcessBody () {
  return [
    '\tSystem::Call "kernel32::GetCurrentProcessId() i.R9"',
    '\tSystem::Call ntdll::RtlAdjustPrivilege(i20,i1,i0,*i)',
    '\t; 按进程名结束后台程序及其子进程，但排除当前安装/卸载程序 PID。',
    '\tnsExec::ExecToLog \'taskkill.exe /F /T /IM "${EXE_NAME}" /FI "PID ne $R9"\'',
    '\tPop $R1',
    '\tnsProcess::_KillProcess "${EXE_NAME}"',
    '\tPop $R1',
    '\tSleep 400'
  ]
}

// 返回安装/卸载时结束占用进程、且不会误杀安装或卸载程序自身的 NSIS 函数。
function createBlockingProcessNsisFunctions () {
  const findBody = createFindBlockingProcessBody()
  const terminateBody = createTerminateBlockingProcessBody()
  return [
    wrapNsisFunction('FindBlockingProcesses', findBody),
    wrapNsisFunction('TerminateBlockingProcesses', terminateBody),
    wrapNsisFunction('un.FindBlockingProcesses', findBody),
    wrapNsisFunction('un.TerminateBlockingProcesses', terminateBody)
  ].join('\r\n')
}

function createProcessCheck ({ prefix, comment, action }) {
  return [
    `\t# ${comment}`,
    `\tCall ${prefix}FindBlockingProcesses`,
    '',
    '\t${If} $R0 == 0',
    `\t\tMessageBox MB_YESNO|MB_ICONQUESTION "\${PRODUCT_NAME} 正在运行，是否关闭程序并继续${action}？$\\r$\\n未保存的数据可能会丢失。" IDNO InstallAbort`,
    '',
    `\t\tCall ${prefix}TerminateBlockingProcesses`,
    `\t\tCall ${prefix}FindBlockingProcesses`,
    '\t\t${If} $R0 == 0',
    '\t\t\tMessageBox MB_OK|MB_ICONSTOP "无法关闭正在运行的程序，请手动退出后重试！"',
    '\t\t\tGoto InstallAbort',
    '\t\t${EndIf}',
    '\t${EndIf}',
    ''
  ].join('\r\n')
}

// 返回安装按钮点击后的进程检查与确认逻辑。
function createInstallProcessCheck () {
  return createProcessCheck({
    prefix: '',
    comment: '一键安装前检查业务程序；确认后关闭它并继续，取消则中止本次安装。',
    action: '安装'
  })
}

// 返回卸载按钮点击后的进程检查与确认逻辑。使用皮肤弹窗，避免系统对话框被卸载窗口挡住。
function createUninstallProcessCheck () {
  return [
    '\t# 卸载前检查业务程序；确认后强制关闭它并继续，取消则中止本次卸载。',
    '\tCall un.FindBlockingProcesses',
    '',
    '\t${If} $R0 == 0',
    '\t\tStrCpy $R8 "${PRODUCT_NAME} 正在运行，是否关闭程序并继续卸载？$\\r$\\n未保存的数据可能会丢失。"',
    '\t\tStrCpy $R7 "1"',
    '\t\tCall un.ShowMsgBox',
    '\t\tPop $0',
    '\t\t${If} $0 == 0',
    '\t\t\tGoto InstallAbort',
    '\t\t${EndIf}',
    '',
    '\t\tCall un.TerminateBlockingProcesses',
    '\t\tCall un.FindBlockingProcesses',
    '\t\t${If} $R0 == 0',
    '\t\t\tStrCpy $R8 "无法关闭正在运行的程序，请手动退出后重试！"',
    '\t\t\tStrCpy $R7 "0"',
    '\t\t\tCall un.ShowMsgBox',
    '\t\t\tGoto InstallAbort',
    '\t\t${EndIf}',
    '\t${EndIf}',
    ''
  ].join('\r\n')
}

module.exports = {
  createBlockingProcessNsisFunctions,
  createInstallProcessCheck,
  createUninstallProcessCheck
}
