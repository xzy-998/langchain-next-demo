; 注册自定义协议：安装后点击 code998:// 深度链接可直接唤起应用；卸载时清理当前用户注册项。
!macro customInstall
  WriteRegStr HKCU "Software\Classes\code998" "" "URL:998_code Protocol"
  WriteRegStr HKCU "Software\Classes\code998" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\code998\DefaultIcon" "" "$INSTDIR\998_code.exe,0"
  WriteRegStr HKCU "Software\Classes\code998\shell\open\command" "" '"$INSTDIR\998_code.exe" "%1"'
!macroend

!macro customUnInstall
  DeleteRegKey HKCU "Software\Classes\code998"
!macroend

; 卸载及升级只移除应用文件，保留安装目录内独立的会话、配置和密钥目录。
!macro customRemoveFiles
  Push $R0
  Push $R1
  SetOutPath "$TEMP"
  FindFirst $R0 $R1 "$INSTDIR\*"

  chatRemoveNext:
    StrCmp $R1 "" chatRemoveDone
    StrCmp $R1 "." chatFindNext
    StrCmp $R1 ".." chatFindNext
    StrCmp $R1 "chat-data" chatFindNext
    ClearErrors
    IfFileExists "$INSTDIR\$R1\*.*" chatRemoveDirectory chatRemoveFile

  chatRemoveDirectory:
    RMDir /r "$INSTDIR\$R1"
    IfErrors chatRemoveFailed chatFindNext

  chatRemoveFile:
    Delete "$INSTDIR\$R1"
    IfErrors chatRemoveFailed chatFindNext

  chatFindNext:
    FindNext $R0 $R1
    Goto chatRemoveNext

  chatRemoveFailed:
    FindClose $R0
    Pop $R1
    Pop $R0
    Abort "无法移除应用文件，请关闭应用后重试。会话数据已保留。"

  chatRemoveDone:
    FindClose $R0
    ; 没有数据时可移除空安装目录；目录非空时不递归删除。
    RMDir "$INSTDIR"
    ClearErrors
    Pop $R1
    Pop $R0
!macroend
