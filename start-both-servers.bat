@echo off
echo Starting Vahtook Admin Panel and Backend...

echo.
echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d e:\vahtook-project-1-demo\backend && node server.js"

timeout /t 3 /nobreak >nul

echo.
echo Starting Admin Panel...
start "Admin Panel" cmd /k "cd /d e:\vahtook-project-1-demo\admin-panel && npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5555
echo Admin Panel: http://localhost:3000 (or next available port)
echo.
pause