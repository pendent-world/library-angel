@echo off
cd /d "%~dp0"
node -e "process.exit((v=>v[0]>22||v[0]==22&&v[1]>=13)(process.versions.node.split('.')) ? 0 : 1)" >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 22.13 or newer from https://nodejs.org/ and open this file again.
  pause
  exit /b 1
)
if not exist node_modules\sharp\package.json goto install
if exist public\ui\heic.js goto launch
:install
echo Installing the app on this computer...
call npm ci --omit=dev
if errorlevel 1 (
  pause
  exit /b 1
)
:launch
if not exist public\angel\sample.json (
  node scripts\sample.mjs
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
node local.mjs --launch
if errorlevel 1 pause
