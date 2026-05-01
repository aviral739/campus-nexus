@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Original Design Fixed
echo ====================================
echo.
echo 📋 Starting your original beautiful frontend with fixes...
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server starting...
echo ⏳ Waiting 10 seconds for backend to fully initialize...
timeout /t 10 /nobreak >nul

echo.
echo 🌐 Step 2: Opening Original Frontend (Height Fixed)...
echo.
cd ..\frontend
start index-fixed-height.html

echo ✅ Original frontend opened!
echo.

echo 🖥️ Step 3: Starting Desktop Database Manager (Reliable)...
echo.
cd ..\database-desktop
start "Desktop Database" cmd /k "START-DESKTOP-RELIABLE.bat"

echo ✅ Desktop database manager starting...
echo ⏳ Waiting 5 seconds for desktop app to initialize...
timeout /t 5 /nobreak >nul

echo.
echo 🎉 Original Fixed System Started!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: Running in separate window (port 5000)
echo    🌐 Original Frontend: Beautiful design with height fixes
echo    🖥️ Desktop Database: Separate window with reliable startup
echo.
echo 💡 Fixes Applied:
echo    ✅ Original beautiful frontend design preserved
echo    ✅ Assignment analytics height limited to 500px max
echo    ✅ Table height limited to 300px with scroll
echo    ✅ Chart height fixed to 200px max
echo    ✅ Desktop database manager with comprehensive checks
echo    ✅ Multiple startup methods for desktop app
echo.
echo 💡 Features:
echo    🗺️ Interactive campus map with live student locations
echo    📊 Assignment submission analytics (height fixed)
echo    📈 Real-time charts and statistics
echo    🔄 Live activity feed
echo    🗄️ Separate desktop database manager window
echo.

pause
