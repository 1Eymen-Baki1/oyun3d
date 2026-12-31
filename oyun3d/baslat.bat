@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Once Node.js kurman gerekiyor: https://nodejs.org
  pause
  exit /b 1
)
call npm install --no-fund --no-audit
if errorlevel 1 (
  echo Kurulum olmadi. Internet baglantini kontrol et.
  pause
  exit /b 1
)
start "" /min cmd /c "timeout /t 2 >nul & start http://localhost:3000"
node server/index.js
pause
