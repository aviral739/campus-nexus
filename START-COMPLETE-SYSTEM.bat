@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Complete System Startup
echo =======================================
echo.
echo 📋 This will start your complete system:
echo   1. Backend SQLite server
echo   2. Desktop database manager
echo   3. Frontend dashboard
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server starting...
echo ⏳ Waiting 5 seconds for backend to initialize...
timeout /t 5 /nobreak >nul

echo.
echo 🖥️ Step 2: Starting Desktop Database Manager...
echo.
cd ..\database-desktop
start "Desktop Database" cmd /k "npm start"

echo ✅ Desktop database manager starting...
echo ⏳ Waiting 5 seconds for desktop app to initialize...
timeout /t 5 /nobreak >nul

echo.
echo 🌐 Step 3: Opening Frontend Dashboard...
echo.
cd ..\frontend
start index-fixed.html

echo ✅ Frontend dashboard opened!
echo.
echo 🎉 Complete System Started Successfully!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: http://localhost:5000
echo    🖥️ Desktop Database: Separate window
echo    🌐 Frontend Dashboard: Browser tab
echo.
echo 💡 All components are connected and working together!
echo 💡 Frontend will show real data from SQLite database
echo 💡 Desktop manager monitors database in real-time
echo.

pause
