const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { applyInstallerTextConfig, replaceUninstallProcessCheck } = require('./script-generate')
const { createUninstallProcessCheck } = require('../nsis-process-guard')
const { getDefaults, getTemplateRoot, getToolRoot, templateConfig } = require('./config')
const { copyBuildAssets } = require('./workspace')


// 在独立临时目录中生成皮肤脚本，读取结果后释放本次测试文件。
async function patchTemplate (template) {
  const current = templateConfig[template]
  const root = getTemplateRoot(template)
  const tempRoot = await fsp.mkdtemp(path.join(os.tmpdir(), `nsis-script-${template}-`))
  try {
    const tempScripts = path.join(tempRoot, 'SetupScripts')
    const tempSkin = path.join(tempScripts, current.skin)
    await fsp.mkdir(tempSkin, { recursive: true })
    await fsp.copyFile(path.join(root, 'SetupScripts', 'commonfunc.nsh'), path.join(tempScripts, 'commonfunc.nsh'))
    await fsp.copyFile(path.join(root, 'SetupScripts', current.skin, current.uiFile), path.join(tempSkin, current.uiFile))
    await applyInstallerTextConfig({
      licenseAgreementText: '《软件许可与服务条款》',
      defaultSetupPath: ''
    }, current, tempRoot)
    return {
      common: await fsp.readFile(path.join(tempScripts, 'commonfunc.nsh'), 'utf16le'),
      ui: await fsp.readFile(path.join(tempSkin, current.uiFile), 'utf16le')
    }
  } finally {
    assert.equal(path.dirname(tempRoot), os.tmpdir())
    await fsp.rm(tempRoot, { recursive: true, force: true })
  }
}

function uninstallBody (source) {
  const start = source.indexOf('Function un.onUninstall')
  const end = source.indexOf('FunctionEnd', start)
  assert.ok(start >= 0, 'missing un.onUninstall')
  return source.slice(start, end)
}

// 安装脚本必须嵌入指定的新版解压器目录；未传入时沿用工具链自带 7-Zip。
async function verifyExtractorEmbedding (template) {
  const current = templateConfig[template]
  const root = getTemplateRoot(template)
  const extractorDirectory = path.join(await fsp.mkdtemp(path.join(os.tmpdir(), `nsis-extractor-src-`)), 'custom-7z')
  for (const extractor of [{ directory: extractorDirectory, modern: true }, null]) {
    const tempRoot = await fsp.mkdtemp(path.join(os.tmpdir(), `nsis-extractor-${template}-`))
    try {
      const tempScripts = path.join(tempRoot, 'SetupScripts')
      const tempSkin = path.join(tempScripts, current.skin)
      await fsp.mkdir(tempSkin, { recursive: true })
      await fsp.copyFile(path.join(root, 'SetupScripts', 'commonfunc.nsh'), path.join(tempScripts, 'commonfunc.nsh'))
      await fsp.copyFile(path.join(root, 'SetupScripts', current.skin, current.uiFile), path.join(tempSkin, current.uiFile))
      await applyInstallerTextConfig({ licenseAgreementText: '', defaultSetupPath: '' }, current, tempRoot, extractor)
      const common = await fsp.readFile(path.join(tempScripts, 'commonfunc.nsh'), 'utf16le')
      if (extractor) {
        assert.ok(common.includes(`File /oname=7z.exe "${path.join(extractorDirectory, '7z.exe')}"`), '安装脚本应嵌入所选新版解压器')
        assert.ok(common.includes(`File /oname=7z.dll "${path.join(extractorDirectory, '7z.dll')}"`), '安装脚本应嵌入配套解压库')
      } else {
        assert.ok(common.includes(`File /oname=7z.exe "${path.join(getToolRoot(), '7z.exe')}"`), '未传入解压器时嵌入工具链自带版本')
      }
    } finally {
      await fsp.rm(tempRoot, { recursive: true, force: true })
    }
  }
  await fsp.rm(path.dirname(extractorDirectory), { recursive: true, force: true })
}

// 验证空正文不会带入模板协议，自定义纯文本和富文本只写入实际配置。
async function verifyLicenseAssets (template) {
  const tempRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'nsis-license-'))
  try {
    const current = templateConfig[template]
    const templateLicense = path.join(tempRoot, 'template-license.rtf')
    await fsp.writeFile(templateLicense, '{\\rtf1 TEMPLATE_DEMO_LICENSE_MUST_NOT_LEAK}')
    for (const scenario of [
      { content: '', expected: null },
      { content: 'PROJECT_LICENSE_ONLY', expected: 'PROJECT_LICENSE_ONLY' },
      { content: '<p><strong>PROJECT_RICH_LICENSE_ONLY</strong></p>', format: 'html', expected: 'PROJECT_RICH_LICENSE_ONLY' }
    ]) {
      await copyBuildAssets({
        ...getDefaults(template), licenseFile: templateLicense,
        licenseContent: scenario.content, licenseFormat: scenario.format
      }, current, getTemplateRoot(template), tempRoot, tempRoot)
      const license = await fsp.readFile(path.join(tempRoot, 'SetupScripts', current.skin, 'licence.rtf'), 'ascii')
      assert.ok(!license.includes('TEMPLATE_DEMO_LICENSE_MUST_NOT_LEAK'), template + ' 不得使用模板演示协议')
      if (scenario.expected) assert.ok(license.includes(scenario.expected), template + ' 必须写入实际正文')
    }
    if (process.env.ELECTRON_NSIS_NATIVE_TEST === '1') {
      await require('./script-generate.native.test').verifyTemplateCompilation(template, tempRoot)
    }
  } finally {
    assert.equal(path.dirname(tempRoot), os.tmpdir())
    await fsp.rm(tempRoot, { recursive: true, force: true })
  }
}

// 验证两套皮肤的进程检查及更新期间的数据保护。
async function main () {
  const sample = [
    'Function un.onUninstall',
    '\tStrCpy $sReserveData $0',
    '\t#此处检测当前是否有程序正在运行，如果正在运行，提示先卸载再安装',
    '\tnsProcess::_FindProcess "${EXE_NAME}"',
    '\tPop $R0',
    '\t${If} $R0 == 0',
    '\t\tStrCpy $R8 "${PRODUCT_NAME} 正在运行，请退出后重试!"',
    '\t\tCall un.ShowMsgBox',
    '\t\tgoto InstallAbort',
    '\t${EndIf}',
    '\tnsNiuniuSkin::SetControlAttribute $hInstallDlg "btnClose" "enabled" "false"',
    'FunctionEnd'
  ].join('\r\n')
  const replaced = replaceUninstallProcessCheck(sample, createUninstallProcessCheck())
  assert.match(replaced, /Call un\.TerminateBlockingProcesses/)
  assert.match(replaced, /是否关闭程序并继续卸载？/)
  assert.doesNotMatch(uninstallBody(replaced), /正在运行，请退出后重试/)
  assert.match(replaced, /btnClose" "enabled" "false"/)

  for (const template of ['demo1', 'demo2']) {
    await verifyLicenseAssets(template)
    await verifyExtractorEmbedding(template)
    const { common, ui } = await patchTemplate(template)
    assert.match(common, /Function un\.FindBlockingProcesses/)
    assert.match(common, /Function un\.TerminateBlockingProcesses/)
    const body = uninstallBody(ui)
    assert.match(body, /Call un\.FindBlockingProcesses/)
    assert.match(body, /Call un\.TerminateBlockingProcesses/)
    assert.match(body, /是否关闭程序并继续卸载？/)
    assert.doesNotMatch(body, /正在运行，请退出后重试/)
    assert.match(body, /Call un\.ShowMsgBox/)
    assert.match(body, /Pop \$0/)
    assert.match(ui, /是否关闭程序并继续安装？/)
    assert.match(ui, /nsNiuniuSkin::SetControlAttribute \$hInstallDlg "btnClose" "enabled" "false"/)
    // 更新和显式保留数据的参数必须在删除 userData 之前处理，不能仅依赖皮肤复选框。
    const cleanupStart = ui.indexOf('Function un.RemoveFiles')
    const cleanupEnd = ui.indexOf('FunctionEnd', cleanupStart)
    const cleanup = ui.slice(cleanupStart, cleanupEnd)
    const removeOffset = cleanup.indexOf('RMDir /r')
    for (const flag of ['--updated', '/KEEP_APP_DATA']) {
      const flagOffset = cleanup.indexOf(`"${flag}"`)
      assert.ok(flagOffset >= 0 && flagOffset < removeOffset, `${template} 必须先处理 ${flag} 再决定是否删除数据`)
    }
    if (process.env.ELECTRON_NSIS_NATIVE_TEST === '1') {
      const { verifySilentInstall, verifySilentUninstall, verifyArchiveExtraction, verifyArchiveConsoleEncoding, verifyExtractionProgress, verifyUninstallProgress } = require('./script-generate.native.test')
      // 两套皮肤共用压缩器，中文控制台编码只需在首个模板验证一次。
      if (template === Object.keys(templateConfig)[0]) await verifyArchiveConsoleEncoding()
      console.log('[原生回归] ' + template + '：解压进度解析')
      await verifyExtractionProgress(template, common)
      console.log('[原生回归] ' + template + '：卸载文件进度')
      await verifyUninstallProgress(template, ui)
      console.log('[原生回归] ' + template + '：长路径解压及压缩包损坏')
      await verifyArchiveExtraction(template, common)
      console.log(`[原生回归] ${template}：首次安装及更新归属校验`)
      await verifySilentInstall(template, ui)
      console.log(`[原生回归] ${template}：静默卸载及数据保留`)
      await verifySilentUninstall(template, ui)
    }
  }

  console.log('nsis/script-generate.test.js ok')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
