@echo off
setlocal
chcp 65001 >nul
title Electron 可视化界面
cd /d "%~dp0"

if not exist "apps\electron\package.json" (
  echo 未找到 apps\electron，请把本脚本放在仓库根目录后双击。
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo 未找到 npm，请先安装 Node.js 并重新打开资源管理器后再双击。
  pause
  exit /b 1
)

echo 正在打开 Electron 可视化界面...
echo 若尚未安装 npm 包，将自动执行 npm install；已安装则直接启动。
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0apps\electron\scripts\open-workbench.ps1"
if errorlevel 1 (
  echo.
  echo 后台启动失败，请检查上方 PowerShell 错误信息。
  pause
  exit /b 1
)

endlocal
