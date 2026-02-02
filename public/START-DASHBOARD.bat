@echo off
cd /d "%~dp0.."
start "Evidence Ladder Server" cmd /k "npm run start"
timeout /t 3 /nobreak >nul
start http://localhost:3000/artificial-analysis-dashboard.html
echo.
echo Dashboard should open in your browser.
echo Keep the server window open. Close it when done.
pause
