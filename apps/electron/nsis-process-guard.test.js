const assert = require('node:assert/strict')
const {
  createBlockingProcessNsisFunctions,
  createInstallProcessCheck,
  createUninstallProcessCheck
} = require('./nsis-process-guard')

const functions = createBlockingProcessNsisFunctions()
assert.match(functions, /^Function FindBlockingProcesses\r\n/m)
assert.match(functions, /^Function TerminateBlockingProcesses\r\n/m)
assert.match(functions, /^Function un\.FindBlockingProcesses\r\n/m)
assert.match(functions, /^Function un\.TerminateBlockingProcesses\r\n/m)
assert.match(functions, /nsProcess::_FindProcess "\$\{EXE_NAME\}"/)
assert.match(functions, /nsProcess::_KillProcess "\$\{EXE_NAME\}"/)
assert.match(functions, /taskkill\.exe \/F \/T \/IM "\$\{EXE_NAME\}"/)
assert.doesNotMatch(functions, /powershell\.exe/)
assert.equal(functions.includes('Function un.TerminateBlockingProcesses'), true)

const install = createInstallProcessCheck()
assert.match(install, /Call FindBlockingProcesses/)
assert.match(install, /是否关闭程序并继续安装？/)
assert.match(install, /Call TerminateBlockingProcesses/)
assert.doesNotMatch(install, /Call un\./)
assert.match(install, /IDNO InstallAbort/)

const uninstall = createUninstallProcessCheck()
assert.match(uninstall, /Call un\.FindBlockingProcesses/)
assert.match(uninstall, /是否关闭程序并继续卸载？/)
assert.match(uninstall, /Call un\.TerminateBlockingProcesses/)
assert.match(uninstall, /强制关闭它并继续/)
assert.match(uninstall, /Call un\.ShowMsgBox/)
assert.match(uninstall, /Pop \$0/)
assert.match(uninstall, /\$0 == 0/)
assert.doesNotMatch(uninstall, /正在运行，请退出后重试/)

console.log('nsis-process-guard.test.js ok')
