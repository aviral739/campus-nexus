@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus\database-desktop"

echo 🖥️ Campus Nexus - Desktop Database Manager
echo ==========================================
echo.
echo 📋 This will launch a standalone desktop database application
echo 🗄️ No browser required - separate desktop window
echo 📊 Real-time database monitoring and management
echo.
echo 🚀 Features:
echo    ✅ Standalone desktop application
echo    ✅ Real-time student records monitoring
echo    ✅ Building occupancy tracking
echo    ✅ Activity logging and analytics
echo    ✅ Beautiful desktop interface
echo    ✅ Auto-refresh every 10 seconds
echo    ✅ Add/edit/delete operations
echo    ✅ Charts and analytics
echo.

echo 📦 Step 1: Installing Electron dependencies...
npm install

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Electron installation failed!
    pause
    exit /b 1
)

echo ✅ Electron installed successfully!
echo.

echo 🚀 Step 2: Starting desktop database manager...
echo.
echo 💡 A separate desktop window will open
echo 💡 This is NOT a browser - it's a real desktop app
echo 💡 Database file: ../database/campus_nexus.db
echo.
echo 🎯 Keep this window open while using the desktop app
echo.

npm start

echo.
echo 🎉 Desktop database manager closed.
pause
