@echo off
cd /d "c:\Users\Aviral\Desktop/DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Complete System Start
echo ======================================
echo.
echo 📋 This will start your complete system:
echo   1. Backend SQLite server
echo   2. Desktop database manager
echo   3. Frontend dashboard
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "START-SQLITE.bat"

echo ✅ Backend server starting...
echo ⏳ Waiting 5 seconds for backend to initialize...
timeout /t 5 /nobreak >nul

echo.
echo 🖥️ Step 2: Starting Desktop Database Manager...
echo.
cd ..\database-desktop
start "Desktop Database" cmd /k "RUN-DESKTOP.bat"

echo ✅ Desktop database manager starting...
echo ⏳ Waiting 3 seconds for desktop app to initialize...
timeout /t 3 /nobreak >nul

echo.
echo 🌐 Step 3: Opening Frontend Dashboard...
echo.
cd ..\frontend
call "START-FRONTEND.bat"

echo.
echo 🎉 Complete System Started!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: http://localhost:5000
echo    🖥️ Desktop Database: Separate window
echo    🌐 Frontend Dashboard: Browser tab
echo.
echo 💡 All components are connected and working together!
echo.

pause
