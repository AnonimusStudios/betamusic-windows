@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul

echo ==============================================
echo    BETA MUSIC 1.9.89 - COMPILACION WINDOWS
echo ==============================================

where node >nul 2>nul || (echo ERROR: Instala Node.js 22.12 o posterior. & goto :error)
where npm >nul 2>nul || (echo ERROR: npm no esta disponible en PATH. & goto :error)

for /f "delims=" %%v in ('node -p "process.versions.node"') do set NODE_VERSION=%%v
echo Node detectado: %NODE_VERSION%
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)" || (echo ERROR: Se requiere Node.js 22.12 o posterior. & goto :error)

echo [1/2] Instalando dependencias con el flujo probado en 1.9.84...
call npm install || goto :error

echo [2/2] Ejecutando pruebas y generando instalador y version portable...
call npm run build:all || goto :error

echo.
echo COMPILACION FINALIZADA. Revisa la carpeta dist.
pause
exit /b 0

:error
echo.
echo ERROR: La compilacion se detuvo. Lee el mensaje anterior; no se ha declarado correcta.
pause
exit /b 1
