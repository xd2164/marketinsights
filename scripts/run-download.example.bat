@echo off
REM 1. Copy this file and rename the copy to: run-download.bat
REM 2. Open run-download.bat, replace PASTE_YOUR_KEY_HERE below with your API key, save
REM 3. Double-click run-download.bat (or run it from a terminal)
set API_KEY=PASTE_YOUR_KEY_HERE

cd /d "%~dp0.."
node scripts/download-artificial-analysis.js %API_KEY%
pause
