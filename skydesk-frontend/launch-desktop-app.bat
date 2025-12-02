@echo off
echo ========================================
echo  TicketFlow Desktop Application Launcher
echo ========================================
echo.
echo Starting React Dev Server...
echo.

cd /d "%~dp0"
start "TicketFlow - React Server" cmd /k "npm run react-start"

echo Waiting for server to start...
timeout /t 5 /nobreak > nul

echo.
echo Starting Electron Desktop App...
echo.

start "TicketFlow - Desktop App" cmd /k "npx electron ."

echo.
echo ========================================
echo  Desktop app should open shortly!
echo ========================================
echo.
echo You can close this window.
pause
