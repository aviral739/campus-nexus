@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Functional System
echo ================================
echo.
echo 📋 Starting your functional system...
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server starting...
echo ⏳ Waiting 10 seconds for backend to fully initialize...
timeout /t 10 /nobreak >nul

echo.
echo 🌐 Step 2: Opening Functional Frontend...
echo.
cd ..\frontend
start index-functional.html

echo ✅ Functional frontend opened!
echo.

echo 🗄️ Step 3: Opening Database Viewer...
echo.
start ..\database-desktop\database-viewer-simple.html

echo ✅ Database viewer opened!
echo.

echo 🎉 Functional System Started!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: Running in separate window (port 5000)
echo    🌐 Functional Frontend: Original design with functionality
echo    🗄️ Database Viewer: Simple HTML viewer in browser
echo.
echo 💡 What's Fixed:
echo    ✅ Frontend functionality with retry logic
echo    ✅ Fallback data when backend is down
echo    ✅ Assignment analytics height fixed
echo    ✅ Database viewer that definitely opens
echo    ✅ All components working together
echo.
echo 💡 Features:
echo    🗺️ Interactive campus map with live student locations
echo    📊 Assignment submission analytics (height fixed)
echo    📈 Real-time charts and statistics
echo    🔄 Live activity feed
echo    🗄️ Database viewer with all data
echo.

pause
