@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Real Data System
echo ================================
echo.
echo 📋 Starting your system with real database data...
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server starting...
echo ⏳ Waiting 10 seconds for backend to fully initialize...
timeout /t 10 /nobreak >nul

echo.
echo 🌐 Step 2: Opening Frontend (Real Data)...
echo.
cd ..\frontend
start index-real-data.html

echo ✅ Frontend with real data opened!
echo.

echo 🖥️ Step 3: Starting Desktop Database Manager...
echo.
cd ..\database-desktop
start "Desktop Database" cmd /k "START-DESKTOP-ULTRA-RELIABLE.bat"

echo ✅ Desktop database manager starting...
echo ⏳ Waiting 5 seconds for desktop app to initialize...
timeout /t 5 /nobreak >nul

echo.
echo 🎉 Real Data System Started!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: Running in separate window (port 5000)
echo    🌐 Frontend: Real data from SQLite database
echo    🖥️ Desktop Database: Separate window with real data
echo.
echo 💡 What's Fixed:
echo    ✅ Desktop database manager with ultra-reliable startup
echo    ✅ Frontend connects to real SQLite data (no static data)
echo    ✅ Assignment analytics height fixed
echo    ✅ Real-time updates from database
echo    ✅ Connection monitoring and retry logic
echo.
echo 💡 Features:
echo    🗺️ Interactive campus map with live student locations
echo    📊 Assignment submission analytics (height fixed)
echo    📈 Real-time charts and statistics
echo    🔄 Live activity feed with real data
echo    🗄️ Separate desktop database manager window
echo    🔄 Auto-refresh every 15 seconds
echo.
echo 💡 If desktop doesn't open:
echo    - Check the desktop window for error messages
echo    - Make sure Node.js is installed
echo    - Frontend will still work with real data
echo.

pause
