@echo off
setlocal
chcp 65001 >nul
title 本机项目管理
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

if not exist "apps\electron\node_modules\electron\path.txt" goto install
if not exist "apps\electron\vue3-frontend\node_modules\vite\bin\vite.js" goto install
goto launch

:install
echo 正在按现有锁文件安装桌面与界面依赖...
call npm run setup
if errorlevel 1 (
  echo 依赖安装失败，请检查上方错误信息。
  pause
  exit /b 1
)

:launch
echo 正在打开本机项目管理...
call npm start
if errorlevel 1 (
  echo.
  echo 启动失败，请检查上方错误信息。
  pause
  exit /b 1
)

endlocal
