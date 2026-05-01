@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\frontend"

echo 🌐 Campus Nexus - Frontend Dashboard
echo ==================================
echo.
echo 📋 Opening frontend dashboard (SQLite Backend)
echo 🗄️ Make sure backend is running on port 5000
echo.

echo 🌐 Opening frontend dashboard...
echo.

start index-fixed.html

echo ✅ Frontend dashboard opened!
echo.
echo 📊 Dashboard: index-fixed.html
echo 🔗 Backend: http://localhost:5000 (must be running)
echo 🔄 Auto-refresh: Every 15 seconds
echo.
echo 💡 If you see no data, start the backend first:
echo    cd ..\backend
echo    node server-sqlite.js
echo.
echo 💡 Or run the complete system:
echo    cd ..
echo    START-COMPLETE-SYSTEM.bat
echo.

pause
