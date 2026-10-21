param([switch]$background)

$ErrorActionPreference = 'Stop'
$electronRoot = Split-Path -Parent $PSScriptRoot

# 将启动任务交给独立的隐藏进程，让双击打开的批处理窗口自动退出。
if (-not $background) {
  try {
    Start-Process -FilePath (Join-Path $PSHOME 'powershell.exe') `
      -ArgumentList ('-NoProfile -ExecutionPolicy Bypass -File "{0}" -background' -f $PSCommandPath) `
      -WorkingDirectory $electronRoot -WindowStyle Hidden | Out-Null
    exit 0
  } catch {
    Write-Host ('无法在后台启动可视化界面：' + $_.Exception.Message)
    exit 1
  }
}

# 后台保留 npm 和开发服务的生命周期，日志用于启动失败时排查。
$logPath = Join-Path ([System.IO.Path]::GetTempPath()) "electron-ui-$PID.log"
try {
  Set-Location -LiteralPath $electronRoot
  & $env:ComSpec /d /s /c ('npm.cmd run ui > "{0}" 2>&1' -f $logPath)
  if ($LASTEXITCODE -ne 0) {
    throw "启动进程退出代码：$LASTEXITCODE"
  }
  Remove-Item -LiteralPath $logPath -Force -ErrorAction SilentlyContinue
} catch {
  # 后台启动失败时显示错误和日志位置，避免隐藏窗口后丢失提示。
  Add-Type -AssemblyName System.Windows.Forms
  [void][System.Windows.Forms.MessageBox]::Show(
    "可视化界面启动或运行失败。`n$($_.Exception.Message)`n`n日志位置：$logPath",
    'Electron 可视化界面',
    [System.Windows.Forms.MessageBoxButtons]::OK,
    [System.Windows.Forms.MessageBoxIcon]::Error
  )
  exit 1
}
