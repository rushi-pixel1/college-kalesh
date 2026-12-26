@echo off
cd /d "%~dp0"
echo COLLEGE KALESH SERVER CHECK
echo.
where node
where npm
echo.
echo Checking http://localhost:8000/ping ...
curl -i --max-time 3 http://localhost:8000/ping
if errorlevel 1 (
 echo.
 echo FAILED: No local server responded on port 8000.
 echo Start RUN_MULTIPLAYER.bat and leave its window open.
) else (
 echo.
 echo SUCCESS: Local server is responding.
)
echo.
echo Processes using port 8000:
netstat -ano | findstr ":8000"
pause
