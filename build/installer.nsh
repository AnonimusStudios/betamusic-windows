; ẞetaMusic NSIS customization — runs after electron-builder detects install mode.
; The normal electron-builder install flow will remove the previous program files
; and install this version when the user confirms. No custom code deletes the
; app's userData folder (main.js keeps it at %APPDATA%\Auro Music).

!macro customInit
  StrCpy $R8 ""
  ; The generated uninstall key stays stable while appId remains com.beta.betamusic.
  ReadRegStr $R8 HKCU "${UNINSTALL_REGISTRY_KEY}" "DisplayVersion"
  ${if} $R8 == ""
    ReadRegStr $R8 HKLM "${UNINSTALL_REGISTRY_KEY}" "DisplayVersion"
  ${endIf}

  ${if} $R8 != ""
    MessageBox MB_ICONQUESTION|MB_YESNO|MB_DEFBUTTON1 "Se ha detectado una versión de ẞetaMusic instalada ($R8).$\r$\n$\r$\nSi continúas, el instalador sustituirá los archivos del programa por la nueva versión.$\r$\nTus canciones, listas y favoritos se almacenan fuera de la carpeta del programa.$\r$\n$\r$\n¿Deseas desinstalar la versión anterior e instalar esta versión?" IDYES betaMusicInstallerContinue
    Abort
    betaMusicInstallerContinue:
  ${endIf}
!macroend
