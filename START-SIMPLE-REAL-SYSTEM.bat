@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Simple Real System
echo ================================
echo.
echo 📋 Starting your system with simple real data...
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server starting...
echo ⏳ Waiting 10 seconds for backend to fully initialize...
timeout /t 10 /nobreak >nul

echo.
echo 🌐 Step 2: Opening Frontend (Simple Real)...
echo.
cd ..\frontend
start index-simple-real.html

echo ✅ Frontend with simple real data opened!
echo.

echo 🖥️ Step 3: Starting Desktop Database Manager...
echo.
cd ..\database-desktop
start "Desktop Database" cmd /k "START-DESKTOP-SIMPLE.bat"

echo ✅ Desktop database manager starting...
echo ⏳ Waiting 5 seconds for desktop app to initialize...
timeout /t 5 /nobreak >nul

echo.
echo 🎉 Simple Real System Started!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: Running in separate window (port 5000)
echo    🌐 Frontend: Simple real data from SQLite database
echo    🖥️ Desktop Database: Separate window with simple startup
echo.
echo 💡 What's Fixed:
echo    ✅ Simple desktop startup (no syntax errors)
echo    ✅ Frontend connects to real SQLite data
echo    ✅ Assignment analytics height fixed
echo    ✅ Real-time updates from database
echo    ✅ Connection monitoring
echo.
echo 💡 Features:
echo    🗺️ Interactive campus map with live student locations
echo    📊 Assignment submission analytics (height fixed)
echo    📈 Real-time charts and statistics
echo    🔄 Live activity feed with real data
echo    🗄️ Separate desktop database manager window
echo    🔄 Auto-refresh every 15 seconds
echo.
echo 💡 Troubleshooting:
echo    - If desktop shows errors, check the desktop window
echo    - If frontend shows "Connecting", make sure backend is running
echo    - Frontend will update automatically when connected
echo.

pause
