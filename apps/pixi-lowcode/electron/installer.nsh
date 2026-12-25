; 自定义卸载/升级清理逻辑：删除安装目录内的程序文件，但保留 data 目录，
; 避免绿色模式数据（<安装目录>\data\pixi-lowcode-data）在升级或卸载时被一并删除。
!macro customRemoveFiles
  SetOutPath $TEMP
  FindFirst $R0 $R1 "$INSTDIR\*.*"
  pixi_remove_loop:
    StrCmp $R1 "" pixi_remove_done
    StrCmp $R1 "." pixi_remove_next
    StrCmp $R1 ".." pixi_remove_next
    StrCmp $R1 "data" pixi_remove_next
    IfFileExists "$INSTDIR\$R1\*.*" pixi_remove_dir pixi_remove_file
  pixi_remove_dir:
    RMDir /r "$INSTDIR\$R1"
    Goto pixi_remove_next
  pixi_remove_file:
    Delete "$INSTDIR\$R1"
  pixi_remove_next:
    FindNext $R0 $R1
    Goto pixi_remove_loop
  pixi_remove_done:
    FindClose $R0
!macroend
