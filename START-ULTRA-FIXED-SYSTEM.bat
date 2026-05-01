@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Ultra Fixed System
echo ================================
echo.
echo 📋 Starting your complete system with maximum fixes...
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server starting...
echo ⏳ Waiting 10 seconds for backend to fully initialize...
timeout /t 10 /nobreak >nul

echo.
echo 🖥️ Step 2: Starting Desktop Database Manager (Ultra Fixed)...
echo.
cd ..\database-desktop
call "START-DESKTOP-ULTRA-FIXED.bat"

echo.
echo 🌐 Step 3: Opening Compact Frontend Dashboard...
echo.
cd ..\frontend
start index-compact.html

echo ✅ Compact frontend dashboard opened!
echo.

echo 🎉 Ultra Fixed System Started!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: Running in separate window (port 5000)
echo    🖥️ Desktop Database: Ultra-fixed startup process
echo    🌐 Frontend Dashboard: Compact version (fixed height)
echo.
echo 💡 Fixes applied:
echo    ✅ Assignment analytics height limited to 400px
echo    ✅ Compact table with scroll (max 220px)
echo    ✅ Ultra-fixed desktop startup with multiple fallbacks
echo    ✅ Better error handling and troubleshooting
echo.
echo 💡 Features:
echo    🗺️ Interactive campus map with live student locations
echo    📊 Compact assignment submission analytics
echo    📈 Real-time charts and statistics
echo    🔄 Live activity feed
echo.

pause
