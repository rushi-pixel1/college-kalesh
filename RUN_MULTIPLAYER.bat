@echo off
setlocal
cd /d "%~dp0"
title College Kalesh - Multiplayer Server
echo ==========================================
echo       COLLEGE KALESH MULTIPLAYER
echo ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed or not on PATH.
  echo Install Node.js LTS from https://nodejs.org/
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm was not found. Reinstall Node.js LTS with npm enabled.
  pause
  exit /b 1
)
if not exist "package.json" (
  echo ERROR: package.json is missing. Extract the complete ZIP first.
  pause
  exit /b 1
)
if not exist "node_modules\socket.io" (
  echo Installing Socket.IO server library. Internet access is required once...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo ERROR: Dependency installation failed.
    echo Check internet access, proxy, antivirus or firewall and retry.
    pause
    exit /b 1
  )
)
echo.
echo Checking whether port 8000 is already in use...
netstat -ano | findstr ":8000" 
echo.
echo Starting server at http://localhost:8000
echo If the server reports EADDRINUSE, close the other process using port 8000.
echo Keep this window open while playing.
echo.
start "" http://localhost:8000
node server.js
echo.
echo Server stopped or failed to start. Read the error above.
pause
