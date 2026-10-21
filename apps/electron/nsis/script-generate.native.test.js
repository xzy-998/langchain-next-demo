const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { randomBytes } = require('node:crypto')
const { getDefaults, getToolRoot, templateConfig, createAppArchiveArgs } = require('./config')
const { generateSetupScript } = require('./script-generate')
const executeFile = promisify(execFile)

// 编译包含真实皮肤的最小安装器，检查公共脚本使用的进度窗口变量已提前声明。
async function verifyTemplateCompilation (template, tempRoot) {
  if (process.platform !== 'win32') return
  const current = templateConfig[template]
  const tempSkin = path.join(tempRoot, 'SetupScripts', current.skin)
  const options = { windowsHide: true, timeout: 60000, maxBuffer: 1024 * 1024 }
  const sevenZip = path.join(getToolRoot(), '7z.exe')
  const payloadRoot = path.join(tempRoot, 'payload')
  await fsp.mkdir(payloadRoot)
  await fsp.writeFile(path.join(payloadRoot, 'app.txt'), '仅供脚本编译验证')
  await executeFile(sevenZip, ['a', '-t7z', path.join(tempRoot, 'SetupScripts', 'app.7z'), '.'], { ...options, cwd: payloadRoot })
  await executeFile(sevenZip, ['a', '-tzip', path.join(tempSkin, 'skin.zip'), '.'], { ...options, cwd: path.join(tempSkin, 'skin') })
  await generateSetupScript({ ...getDefaults(template), projectRoot: tempRoot }, current, tempRoot, path.join(tempRoot, 'fixture.exe'))
  const result = await executeFile(path.join(getToolRoot(), 'NSIS', 'makensis.exe'), ['/V3', path.join(tempSkin, 'visual_setup.nsi')], options)
  assert.doesNotMatch(result.stdout + result.stderr, /unknown variable|unknown constant/i, template + ' 不得在变量声明前引用进度窗口')
}

// 提取生成器的完整 NSIS 区块，以真实编译执行验证其文件操作。
function nsisBlock (source, start, end) {
  const offset = source.indexOf(start)
  assert.ok(offset >= 0, `缺少 ${start}`)
  return source.slice(offset, source.indexOf(end, offset) + end.length)
}

// 保留生成器声明的原生执行页，同时模拟两套皮肤都使用自定义页面的真实前提。
function silentExecutionPages (source, uninstall = false) {
  const prefix = uninstall ? 'UninstPage' : 'Page'
  const callback = uninstall ? 'un.skipNativeProgressPage' : 'skipNativeProgressPage'
  const nativePage = source.match(new RegExp(`^${prefix} instfiles[^\\r\\n]*`, 'm'))
  return nativePage ? `${nativePage[0]}\r\n${nsisBlock(source, `Function ${callback}`, 'FunctionEnd')}` : ''
}

// 在临时目录执行真实静默卸载入口，验证退出成功时程序确实移除、用户数据仍保留。
async function verifySilentUninstall (template, ui) {
  if (process.platform !== 'win32') return
  const tempParent = await fsp.realpath(os.tmpdir())
  const tempRoot = await fsp.mkdtemp(path.join(tempParent, `nsis-uninstall-${template}-`))
  try {
    const installDir = path.join(tempRoot, '安装 测试')
    const dataDir = path.join(tempRoot, 'user-data')
    const registryMarker = path.join(tempRoot, 'registered.txt')
    const padding = path.join(tempRoot, 'padding.bin')
    const bootstrap = path.join(tempRoot, 'bootstrap.exe')
    const uninstaller = path.join(tempRoot, 'uninstall.exe')
    await fsp.writeFile(padding, randomBytes(65536))
    // 仅将外部登记和 AppData 定位到测试目录；卸载入口与文件删除逻辑使用真实生成结果。
    const removeFiles = nsisBlock(ui, 'Function un.RemoveFiles', 'FunctionEnd')
      .replaceAll('$APPDATA\\${WORKSPACE_ID}', dataDir)
    const source = [
      'RequestExecutionLevel user', 'SilentInstall silent', 'AutoCloseWindow true',
      `OutFile "${bootstrap}"`, `InstallDir "${tempRoot}"`,
      '!include "FileFunc.nsh"', '!include "LogicLib.nsh"',
      '!define WORKSPACE_ID "qa-workspace"', '!define INSTALL_PAGE_UNISTCONFIG 3', '!define INSTALL_PAGE_UNISTFINISH 5',
      'Var sReserveData', 'Var hInstallDlg', 'Var UnInstallValue', 'Var InstallState',
      'Var uninstallFileTotal', 'Var uninstallFileDone',
      'UninstPage custom un.fixturePage', 'Function un.fixturePage', 'Abort', 'FunctionEnd',
      silentExecutionPages(ui, true),
      'Section "Bootstrap"', `SetOutPath "${tempRoot}"`, `WriteUninstaller "${uninstaller}"`, 'SectionEnd',
      'Section "un.Padding"', `SetOutPath "${tempRoot}"`, 'SetCompress off',
      `File /oname=uninstall-padding.bin "${padding}"`, 'Delete "$OUTDIR\\uninstall-padding.bin"', 'SectionEnd',
      nsisBlock(ui, 'Section "un.silentInstallSec"', 'SectionEnd'),
      removeFiles, nsisBlock(ui, 'Function un.onDeleteFileFound', 'FunctionEnd'),
      nsisBlock(ui, 'Function un.onCountUninstallFile', 'FunctionEnd'),
      'Function un.FindBlockingProcesses', 'StrCpy $R0 1', 'FunctionEnd',
      'Function un.ShowMsgBox', 'SetErrorLevel 91', 'Push 0', 'FunctionEnd',
      'Function un.DeleteShotcutAndInstallInfo', `Delete "${registryMarker}"`, 'FunctionEnd'
    ].join('\r\n')
    const script = path.join(tempRoot, 'uninstall.nsi')
    await fsp.writeFile(script, `\ufeff${source}`, 'utf16le')
    const options = { windowsHide: true, timeout: 60000, maxBuffer: 1024 * 1024 }
    await executeFile(path.join(getToolRoot(), 'NSIS', 'makensis.exe'), ['/V2', script], options)
    await executeFile(bootstrap, ['/S'], options)
    for (const flags of [[], ['--updated'], ['/KEEP_APP_DATA']]) {
      await fsp.mkdir(installDir, { recursive: true })
      await fsp.mkdir(dataDir, { recursive: true })
      await fsp.writeFile(path.join(installDir, 'workspace-install.ini'), '[application]\r\nworkspaceId=qa-workspace\r\n')
      await fsp.writeFile(path.join(installDir, 'app.exe'), 'qa program')
      // 安装器支持长路径后，卸载也必须能移除同样深度的运行文件。
      let longDirectory = path.join(installDir, 'resources', 'app')
      while (longDirectory.length < 260) longDirectory = path.join(longDirectory, 'runtime-directory')
      const longRuntime = path.join(longDirectory, 'runtime.js')
      assert.ok(longRuntime.length > 260)
      await fsp.mkdir(path.dirname(longRuntime), { recursive: true })
      await fsp.writeFile(longRuntime, 'qa long-path runtime')
      await fsp.writeFile(registryMarker, 'qa registration')
      await fsp.writeFile(path.join(dataDir, 'draft.txt'), '需要保留的中文草稿')
      await executeFile(uninstaller, ['/S', ...flags, `_?=${installDir}`], { ...options, windowsVerbatimArguments: true })
      assert.equal(await fsp.stat(installDir).catch(() => null), null, `${template} 静默卸载返回成功却保留程序目录`)
      assert.equal(await fsp.stat(registryMarker).catch(() => null), null, `${template} 静默卸载必须移除登记`)
      assert.equal(await fsp.readFile(path.join(dataDir, 'draft.txt'), 'utf8'), '需要保留的中文草稿')
    }
    // 无归属和其他工作区目录不能因误传 _? 参数而被静默删除。
    for (const workspace of [null, 'another-workspace']) {
      await fsp.mkdir(installDir, { recursive: true })
      const identity = path.join(installDir, 'workspace-install.ini')
      if (workspace) await fsp.writeFile(identity, `[application]\r\nworkspaceId=${workspace}\r\n`)
      else await fsp.rm(identity, { force: true })
      await fsp.writeFile(path.join(installDir, 'app.exe'), '不能删除的程序')
      await fsp.writeFile(registryMarker, '保留登记')
      const result = await executeFile(uninstaller, ['/S', `_?=${installDir}`], { ...options, windowsVerbatimArguments: true }).then(() => 0, error => error.code)
      assert.equal(result, 2, `${template} 必须拒绝缺失或不匹配的卸载归属`)
      assert.equal(await fsp.readFile(path.join(installDir, 'app.exe'), 'utf8'), '不能删除的程序')
      assert.equal(await fsp.readFile(registryMarker, 'utf8'), '保留登记')
    }
  } finally {
    assert.equal(path.dirname(tempRoot), tempParent)
    await fsp.rm(tempRoot, { recursive: true, force: true })
  }
}

// 删除超过旧逻辑上限的真实文件，验证卸载进度按文件总量计算且收尾前不到 100%。
async function verifyUninstallProgress (template, ui) {
  if (process.platform !== 'win32') return
  const tempParent = await fsp.realpath(os.tmpdir())
  const tempRoot = await fsp.mkdtemp(path.join(tempParent, 'nsis-uninstall-progress-' + template + '-'))
  try {
    const installDir = path.join(tempRoot, 'payload')
    await fsp.mkdir(installDir)
    let longDirectory = installDir
    while (longDirectory.length < 260) longDirectory = path.join(longDirectory, 'nested-runtime')
    await fsp.mkdir(longDirectory, { recursive: true })
    for (let index = 0; index < 60; index += 1) {
      await fsp.writeFile(path.join(index < 30 ? installDir : longDirectory, index + '.txt'), '待卸载文件')
    }
    const bootstrap = path.join(tempRoot, 'bootstrap.exe')
    const uninstaller = path.join(tempRoot, 'uninstall.exe')
    const script = path.join(tempRoot, 'progress.nsi')
    const trace = path.join(tempRoot, 'progress.txt')
    const deleteFile = nsisBlock(ui, 'Function un.onDeleteFileFound', 'FunctionEnd')
      .replace('Push "LocateNext"', 'FileWrite $progressTrace "$UnInstallValue$\\r$\\n"\r\nPush "LocateNext"')
    const source = [
      'RequestExecutionLevel user', 'SilentInstall silent', 'AutoCloseWindow true',
      `OutFile "${bootstrap}"`, `InstallDir "${installDir}"`,
      '!include "LogicLib.nsh"', '!include "FileFunc.nsh"',
      'Var hInstallDlg', 'Var UnInstallValue', 'Var uninstallFileTotal', 'Var uninstallFileDone', 'Var progressTrace',
      'Page instfiles', 'UninstPage instfiles',
      'Section', `WriteUninstaller "${uninstaller}"`, 'SectionEnd',
      'Section "un.Test"', 'StrCpy $uninstallFileTotal 0', 'StrCpy $uninstallFileDone 0', 'StrCpy $UnInstallValue 5',
      'StrCpy $R2 "\\\\?\\$INSTDIR"', '${Locate} "$R2" "/L=F /G=1 /M=*.*" "un.onCountUninstallFile"',
      `FileOpen $progressTrace "${trace}" w`, '${Locate} "$R2" "/L=F /G=1 /M=*.*" "un.onDeleteFileFound"',
      'FileClose $progressTrace', 'SectionEnd', deleteFile, nsisBlock(ui, 'Function un.onCountUninstallFile', 'FunctionEnd')
    ].join('\r\n')
    await fsp.writeFile(script, '\ufeff' + source, 'utf16le')
    const options = { windowsHide: true, timeout: 60000, maxBuffer: 1024 * 1024 }
    await executeFile(path.join(getToolRoot(), 'NSIS', 'makensis.exe'), ['/V2', script], options)
    await executeFile(bootstrap, ['/S'], options)
    await executeFile(uninstaller, ['/S', `_?=${installDir}`], { ...options, windowsVerbatimArguments: true })
    const remaining = await fsp.readdir(installDir, { recursive: true, withFileTypes: true })
    assert.deepEqual(remaining.filter(entry => entry.isFile()), [], template + ' 必须实际删除包含深层目录在内的全部文件')
    const progress = (await fsp.readFile(trace, 'utf8')).trim().split(/\s+/).map(Number)
    assert.equal(progress.length, 60)
    assert.equal(progress[0], 6)
    assert.equal(progress.at(-1), 95)
    assert.ok(progress.every((value, index) => value < 100 && (index === 0 || value >= progress[index - 1])), template + ' 卸载进度不能倒退或提前完成')
  } finally {
    assert.equal(path.dirname(tempRoot), tempParent)
    await fsp.rm(tempRoot, { recursive: true, force: true })
  }
}

// 验证首次静默安装可进入写入阶段，更新仍严格检查原目录的工作区标识。
async function verifySilentInstall (template, ui) {
  if (process.platform !== 'win32') return
  const tempParent = await fsp.realpath(os.tmpdir())
  const tempRoot = await fsp.mkdtemp(path.join(tempParent, `nsis-install-${template}-`))
  try {
    const installer = path.join(tempRoot, 'install.exe')
    const installDir = path.join(tempRoot, '安装 测试')
    const script = path.join(tempRoot, 'install.nsi')
    const source = [
      'RequestExecutionLevel user', 'SilentInstall silent', 'AutoCloseWindow true',
      `OutFile "${installer}"`, 'InstallDir "1"',
      '!include "FileFunc.nsh"', '!include "LogicLib.nsh"',
      '!define WORKSPACE_ID "qa-workspace"', '!define PRODUCT_PATHNAME "qa-workspace"',
      'Var updatePreviousExe', 'Var isUpdateInstall',
      'Page custom fixturePage', 'Function fixturePage', 'Abort', 'FunctionEnd',
      silentExecutionPages(ui),
      'Function .onInit', 'Call prepareUpdateInstall', 'FunctionEnd',
      'Function GenerateSetupAddress', `StrCpy $INSTDIR "${installDir}"`, 'FunctionEnd',
      nsisBlock(ui, 'Function validateWorkspaceInstall', 'FunctionEnd'),
      nsisBlock(ui, 'Function prepareUpdateInstall', 'FunctionEnd'),
      'Section "Install"', 'SetOutPath "$INSTDIR"', 'FileOpen $0 "$INSTDIR\\written.txt" w',
      'FileWrite $0 "installed"', 'FileClose $0', 'SectionEnd'
    ].join('\r\n')
    await fsp.writeFile(script, `\ufeff${source}`, 'utf16le')
    const options = { windowsHide: true, timeout: 60000, maxBuffer: 1024 * 1024 }
    await executeFile(path.join(getToolRoot(), 'NSIS', 'makensis.exe'), ['/V2', script], options)
    for (const scenario of [
      { name: '首次安装', flags: [], workspace: null, allowed: true },
      { name: '同工作区更新', flags: ['--updated'], workspace: 'qa-workspace', allowed: true },
      { name: '其他工作区更新', flags: ['--updated'], workspace: 'other-workspace', allowed: false },
      { name: '缺少标识的更新', flags: ['--updated'], workspace: null, allowed: false }
    ]) {
      await fsp.mkdir(installDir, { recursive: true })
      const identity = path.join(installDir, 'workspace-install.ini')
      if (scenario.workspace) await fsp.writeFile(identity, `[application]\r\nworkspaceId=${scenario.workspace}\r\n`)
      else await fsp.rm(identity, { force: true })
      await fsp.rm(path.join(installDir, 'written.txt'), { force: true })
      const result = await executeFile(installer, ['/S', ...scenario.flags, `/D=${installDir}`], { ...options, windowsVerbatimArguments: true }).then(() => 0, error => error.code)
      assert.equal(result, scenario.allowed ? 0 : 2, `${template} ${scenario.name}退出码不正确`)
      assert.equal(Boolean(await fsp.stat(path.join(installDir, 'written.txt')).catch(() => null)), scenario.allowed)
    }
  } finally {
    assert.equal(path.dirname(tempRoot), tempParent)
    await fsp.rm(tempRoot, { recursive: true, force: true })
  }
}


// 执行真实进度解析，验证跨批输出、无效内容和倒退值不会造成错误进度。
async function verifyExtractionProgress (template, common) {
  if (process.platform !== 'win32') return
  const tempParent = await fsp.realpath(os.tmpdir())
  const tempRoot = await fsp.mkdtemp(path.join(tempParent, 'nsis-progress-' + template + '-'))
  try {
    const installer = path.join(tempRoot, 'progress.exe')
    const trace = path.join(tempRoot, 'progress.txt')
    const script = path.join(tempRoot, 'progress.nsi')
    const chunks = ['  0%$\\r', '  2', '5%$\\r', '  1%$\\r', ' 50%$\\r', '999%$\\r', 'file 100%$\\r', ' 99%$\\r', '100%$\\r']
    const source = [
      'RequestExecutionLevel user', 'SilentInstall silent', 'AutoCloseWindow true',
      `OutFile "${installer}"`, '!include "LogicLib.nsh"', '!include "StrFunc.nsh"', '${StrStr}',
      'Var hInstallDlg', 'Var installProgress', 'Var extractProgressDigits', 'Var extractProgressSkipLine',
      'Page instfiles', 'Section', 'StrCpy $installProgress 10', 'StrCpy $extractProgressDigits ""',
      'StrCpy $extractProgressSkipLine 0', `FileOpen $9 "${trace}" w`,
      ...chunks.flatMap(chunk => [`StrCpy $0 "${chunk}"`, 'Call updateExtractProgress', 'FileWrite $9 "$installProgress$\\r$\\n"']),
      'FileClose $9', 'SectionEnd', nsisBlock(common, 'Function updateExtractProgress', 'FunctionEnd')
    ].join('\r\n')
    await fsp.writeFile(script, '\ufeff' + source, 'utf16le')
    const options = { windowsHide: true, timeout: 60000, maxBuffer: 1024 * 1024 }
    await executeFile(path.join(getToolRoot(), 'NSIS', 'makensis.exe'), ['/V2', script], options)
    await executeFile(installer, ['/S'], options)
    const progress = (await fsp.readFile(trace, 'utf8')).trim().split(/\s+/).map(Number)
    assert.deepEqual(progress, [10, 10, 30, 30, 50, 50, 50, 89, 90], template + ' 必须按真实百分比更新且不能倒退或提前完成')
  } finally {
    assert.equal(path.dirname(tempRoot), tempParent)
    await fsp.rm(tempRoot, { recursive: true, force: true })
  }
}

// 用真实解压流程验证长路径文件完整写入，并拒绝把损坏压缩包报告为安装成功。
async function verifyArchiveExtraction (template, common) {
  if (process.platform !== 'win32') return
  const tempParent = await fsp.realpath(os.tmpdir())
  const tempRoot = await fsp.mkdtemp(path.join(tempParent, 'nsis-extract-' + template + '-'))
  try {
    const payloadRoot = path.join(tempRoot, 'payload')
    const relativeFile = path.join('resources', 'app', 'node_modules', 'electron-updater', 'out', 'differentialDownloader', 'ProgressDifferentialDownloadCallbackTransform.js')
    const content = '需要完整安装的更新器运行文件'
    await fsp.mkdir(path.dirname(path.join(payloadRoot, relativeFile)), { recursive: true })
    await fsp.writeFile(path.join(payloadRoot, relativeFile), content)
    const options = { windowsHide: true, timeout: 120000, maxBuffer: 1024 * 1024 }
    const archive = path.join(tempRoot, 'app.7z')
    await executeFile(path.join(getToolRoot(), '7z.exe'), ['a', '-t7z', '-mx=1', archive, '.'], { ...options, cwd: payloadRoot })
    const installDir = path.join(tempRoot, '中文 安装目录', 'long-directory-'.repeat(7))
    assert.ok(path.join(installDir, relativeFile).length > 260)
    for (const corrupted of [false, true]) {
      if (corrupted) await fsp.writeFile(archive, '不是有效的压缩包')
      const installer = path.join(tempRoot, corrupted ? 'corrupt.exe' : 'valid.exe')
      const script = path.join(tempRoot, 'extract.nsi')
      const marker = path.join(tempRoot, 'installation-complete.txt')
      const trace = path.join(tempRoot, 'extraction-stage.txt')
      const source = [
        'RequestExecutionLevel user', 'SilentInstall silent', 'AutoCloseWindow true',
        'OutFile "' + installer + '"', 'InstallDir "' + installDir + '"',
        '!include "LogicLib.nsh"', '!include "StrFunc.nsh"', '${StrStr}',
        '!define INSTALL_7Z_PATH "' + archive + '"', '!define INSTALL_7Z_NAME "app.7z"',
        'Var installExtracted', 'Var hInstallDlg', 'Var installProgress', 'Var extractProgressDigits', 'Var extractProgressSkipLine',
        'Page instfiles',
        'Function .onInit', 'FileOpen $0 "' + trace + '" w', 'FileWrite $0 "initialized"', 'FileClose $0', 'FunctionEnd',
        'Section', 'FileOpen $0 "' + trace + '" w', 'FileWrite $0 "extracting"', 'FileClose $0', 'Call ExtractFunc',
        'FileOpen $0 "' + marker + '" w', 'FileWrite $0 "complete"', 'FileClose $0', 'SectionEnd',
        nsisBlock(common, 'Function ExtractFunc', 'FunctionEnd'),
        nsisBlock(common, 'Function extractArchiveWithProgress', 'FunctionEnd'),
        nsisBlock(common, 'Function updateExtractProgress', 'FunctionEnd'),
        'Function ExtractCallback', 'Pop $1', 'Pop $2', 'FunctionEnd'
      ].join('\r\n')
      await fsp.writeFile(script, '\ufeff' + source, 'utf16le')
      await executeFile(path.join(getToolRoot(), 'NSIS', 'makensis.exe'), ['/V2', script], options)
      await fsp.rm(marker, { force: true })
      const startedAt = Date.now()
      const result = await executeFile(installer, ['/S'], options).then(() => 0, async (error) => {
        console.error({ message: error.message, code: error.code, signal: error.signal, stage: await fsp.readFile(trace, 'utf8').catch(() => '未进入初始化') })
        return error.code
      })
      console.log('[原生解压] ' + template + ' 损坏=' + corrupted + ' 耗时=' + (Date.now() - startedAt) + 'ms')
      assert.equal(result, corrupted ? 2 : 0, template + ' 解压退出码必须反映实际结果')
      assert.equal(Boolean(await fsp.stat(marker).catch(() => null)), !corrupted, template + ' 解压失败不得进入安装完成阶段')
      if (!corrupted) assert.equal(await fsp.readFile(path.join(installDir, relativeFile), 'utf8'), content)
    }
  } finally {
    assert.equal(path.dirname(tempRoot), tempParent)
    await fsp.rm(tempRoot, { recursive: true, force: true })
  }
}

// 通过真实7-Zip验证中文归档路径输出为UTF-8，避免Windows错误日志与文件路径乱码。
async function verifyArchiveConsoleEncoding () {
  if (process.platform !== 'win32') return
  const tempParent = await fsp.realpath(os.tmpdir())
  const tempRoot = await fsp.mkdtemp(path.join(tempParent, 'nsis-console-'))
  try {
    const payloadRoot = path.join(tempRoot, 'payload')
    await fsp.mkdir(payloadRoot)
    await fsp.writeFile(path.join(payloadRoot, '业务文件.txt'), '控制台编码回归')
    const archive = path.join(tempRoot, '中文归档.7z')
    const result = await executeFile(path.join(getToolRoot(), '7z.exe'), createAppArchiveArgs(archive, payloadRoot), {
      windowsHide: true, encoding: 'buffer', timeout: 120000, maxBuffer: 1024 * 1024
    })
    assert.ok(result.stdout.toString('utf8').includes('中文归档.7z'), '7-Zip的中文路径日志必须按UTF-8输出')
    console.log('[原生压缩] UTF-8日志与中文归档路径正常')
  } finally {
    assert.equal(path.dirname(tempRoot), tempParent)
    await fsp.rm(tempRoot, { recursive: true, force: true })
  }
}

module.exports = { verifySilentInstall, verifySilentUninstall, verifyArchiveExtraction, verifyArchiveConsoleEncoding, verifyExtractionProgress, verifyUninstallProgress, verifyTemplateCompilation }

// 显式运行原生入口才启动本机安装程序，常规单元回归不会操作安装环境。
if (require.main === module) {
  process.env.ELECTRON_NSIS_NATIVE_TEST = '1'
  require('./script-generate.test')
}
