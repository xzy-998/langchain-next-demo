@echo off
@rem 从用户配置或 Windows 应用注册信息定位微信，不固定安装盘和安装目录。
set "wechatPath=%WECHAT_EXECUTABLE%"
if defined wechatPath goto launch
for /f "tokens=2,*" %%A in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\App Paths\Weixin.exe" /ve 2^>nul') do if "%%A"=="REG_SZ" set "wechatPath=%%B"
if defined wechatPath goto launch
for /f "tokens=2,*" %%A in ('reg query "HKLM\Software\Microsoft\Windows\CurrentVersion\App Paths\Weixin.exe" /ve 2^>nul') do if "%%A"=="REG_SZ" set "wechatPath=%%B"
if defined wechatPath goto launch
for /f "tokens=2,*" %%A in ('reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\App Paths\WeChat.exe" /ve 2^>nul') do if "%%A"=="REG_SZ" set "wechatPath=%%B"
if defined wechatPath goto launch
for /f "tokens=2,*" %%A in ('reg query "HKLM\Software\Microsoft\Windows\CurrentVersion\App Paths\WeChat.exe" /ve 2^>nul') do if "%%A"=="REG_SZ" set "wechatPath=%%B"
if not defined wechatPath exit /b 1
:launch
if not exist "%wechatPath%" exit /b 1
start "" "%wechatPath%"
start "" "%wechatPath%"
