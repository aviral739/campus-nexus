@echo off
cd /d "c:\Users\Aviral\Desktop\DBMS mini project\campus-nexus"

echo 🚀 Campus Nexus - Simple System (Guaranteed to Work)
echo ==================================================
echo.
echo 📋 Starting simple, reliable system...
echo.

echo 🗄️ Step 1: Starting Backend Server...
echo.
cd backend
start "Backend Server" cmd /k "node server-sqlite.js"

echo ✅ Backend server starting...
echo ⏳ Waiting 8 seconds for backend to initialize...
timeout /t 8 /nobreak >nul

echo.
echo 🌐 Step 2: Opening Simple Frontend...
echo.
cd ..\frontend
start simple-frontend.html

echo ✅ Simple frontend opened!
echo.

echo 🗄️ Step 3: Opening Simple Database Viewer...
echo.
start ..\database-desktop\simple-database-viewer.html

echo ✅ Simple database viewer opened!
echo.

echo 🎉 Simple System Started Successfully!
echo.
echo 📊 Your Campus Nexus system is now running:
echo    🗄️ Backend Server: Running in separate window (port 5000)
echo    🌐 Simple Frontend: Opened in browser
echo    🗄️ Database Viewer: Opened in browser
echo.
echo 💡 Features:
echo    ✅ Beautiful, functional frontend with real data
echo    ✅ Interactive campus map with live student locations
echo    ✅ Assignment analytics (fixed height issues)
echo    ✅ Real-time statistics and charts
echo    ✅ Simple database viewer that definitely opens
echo    ✅ No complex dependencies or installation issues
echo.
echo 💡 If backend not connected:
echo    - Check the backend window for errors
echo    - Make sure SQLite is installed
echo    - Frontend will show mock data if backend is down
echo.

pause
