@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   StudyPilot is starting...
echo   URL: http://127.0.0.1:8765
echo   Close this window to stop the server
echo ============================================
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://127.0.0.1:8765/"
python main.py --port 8765
pause
