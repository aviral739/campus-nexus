@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Complete System (Final)
echo ====================================
echo.
echo 📋 Starting your complete system...
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server starting...
echo ⏳ Waiting 8 seconds for backend to initialize...
timeout /t 8 /nobreak >nul

echo.
echo 🖥️ Step 2: Starting Desktop Database Manager...
echo.
cd ..\database-desktop
call "START-DESKTOP-FIXED.bat"

echo.
echo 🌐 Step 3: Opening Frontend Dashboard...
echo.
cd ..\frontend
start index-complete.html

echo ✅ Frontend dashboard opened!
echo.

echo 🎉 Complete System Started!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: Running in separate window (port 5000)
echo    🖥️ Desktop Database: Should open in separate window
echo    🌐 Frontend Dashboard: Opened in browser
echo.
echo 💡 Features:
echo    🗺️ Interactive campus map with live student locations
echo    📊 Assignment submission analytics (fixed height)
echo    📈 Real-time charts and statistics
echo    🔄 Live activity feed
echo.

pause
